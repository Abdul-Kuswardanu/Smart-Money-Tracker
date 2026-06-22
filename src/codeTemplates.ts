import { CodeTemplate } from "./types";

export const ci3Templates: CodeTemplate[] = [
  {
    name: "MySQL DDL Schema",
    filename: "database/schema.sql",
    language: "sql",
    icon: "Database",
    description: "Definisi struktur tabel database MySQL untuk menyimpan riwayat transaksi otomatis.",
    code: `-- Smart Money Tracker MySQL DDL Schema
-- Simpan file ini di folder database/schema.sql

CREATE DATABASE IF NOT EXISTS \`smart_money_tracker\`;
USE \`smart_money_tracker\`;

CREATE TABLE \`transactions\` (
  \`id\` int(11) NOT NULL AUTO_INCREMENT,
  \`user_id\` int(11) NOT NULL DEFAULT '1', -- Default 1 untuk simulasi single-user
  \`amount\` int(11) NOT NULL,
  \`category\` varchar(100) NOT NULL,
  \`description\` text NOT NULL,
  \`created_at\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`
  },
  {
    name: "CodeIgniter 3 Model",
    filename: "application/models/Transaction_model.php",
    language: "php",
    icon: "FileCode",
    description: "Model CodeIgniter 3 dengan Active Record untuk manipulasi data tabel transactions.",
    code: `<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Transaction_model extends CI_Model {

    public function __construct() {
        parent::__construct();
        // Memuat database jika belum di-autoload di config/autoload.php
        $this->load->database();
    }

    /**
     * Menyimpan data transaksi pengeluaran baru
     * @param array $data
     * @return boolean
     */
    public function insert_transaction($data) {
        return $this->db->insert('transactions', $data);
    }

    /**
     * Mengambil semua transaksi berdasarkan user_id, diurutkan dari yang terbaru
     * @param int $user_id
     * @return array
     */
    public function get_all_transactions($user_id = 1) {
        $this->db->where('user_id', $user_id);
        $this->db->order_by('created_at', 'DESC');
        return $this->db->get('transactions')->result_array();
    }
}`
  },
  {
    name: "CodeIgniter 3 Controller",
    filename: "application/controllers/Transaction.php",
    language: "php",
    icon: "Cpu",
    description: "Controller modular untuk integrasi API Gemini via call cURL dan parse data JSON bebas.",
    code: `<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Transaction extends CI_Controller {

    // Masukkan API Key Gemini Anda di sini atau letakkan di config/constants.php
    private $gemini_api_key = 'YOUR_GEMINI_API_KEY';

    public function __construct() {
        parent::__construct();
        $this->load->model('Transaction_model');
        $this->load->library('session');
        $this->load->helper('url');
    }

    /**
     * Tampilan utama dashboard pencatatan transaksi
     */
    public function index() {
        // Mengambil semua transaksi untuk user_id = 1 (simulasi current user)
        $data['transactions'] = $this->Transaction_model->get_all_transactions(1);
        $this->load->view('dashboard', $data);
    }

    /**
     * Memproses input mentah / raw text menggunakan Gemini AI API via cURL
     */
    public function process() {
        $raw_text = $this->input->post('raw_expense_text', TRUE);

        if (empty($raw_text)) {
            $this->session->set_flashdata('error', 'Teks transaksi tidak boleh kosong!');
            redirect('transaction');
        }

        // Panggil helper/fungsi internal untuk analisis Gemini AI
        $gemini_result = $this->_call_gemini_api($raw_text);

        if ($gemini_result && isset($gemini_result['amount'])) {
            // Pemetaan data ke skema MySQL
            $data_insert = [
                'user_id'     => 1, // Simulasi User ID aktif
                'amount'      => (int)$gemini_result['amount'],
                'category'    => htmlspecialchars($gemini_result['category']),
                'description' => htmlspecialchars($gemini_result['description'])
            ];

            // Simpan transaksi di database via Model
            $db_status = $this->Transaction_model->insert_transaction($data_insert);

            if ($db_status) {
                $this->session->set_flashdata('success', 'Transaksi berhasil dicatat secara otomatis via Gemini AI!');
            } else {
                $this->session->set_flashdata('error', 'Gagal menyimpan transaksi ke database MySQL.');
            }
        } else {
            $this->session->set_flashdata('error', 'Gagal mengekstrak teks. Pastikan kalimat Anda menyebutkan jumlah uang dan jenis pengeluaran.');
        }

        redirect('transaction');
    }

    /**
     * Memanggil Gemini API via cURL (POST)
     * Menggunakan model modern gemini-2.5-flash / gemini-3.5-flash
     * 
     * @param string $text
     * @return array|boolean
     */
    private function _call_gemini_api($text) {
        // Menggunakan model gemini-1.5-flash / gemini-2.5-flash berbasis endpoints Google AI
        $url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=' . $this->gemini_api_key;

        // Prompt rekayasa agar Gemini menghasilkan format JSON murni
        $prompt = "You are an intelligent financial assistant tool. Analyze this user input text describing a daily expense: \\\"" . $text . "\\\". " .
                  "Extract: 1) the numerical amount, 2) a clear standard category, and 3) a brief descriptive item label. " .
                  "You MUST return ONLY a valid JSON object string. Do NOT output any backticks (\`\`\`json), markdown format, or extra conversational text. " .
                  "Choose a standard category like: Food & Beverage, Transport, Utilities, Entertainment, Shopping, Health, Education, or Others. " .
                  "Format exactly like this example:\\n" .
                  "{\\\"amount\\\": 35000, \\\"category\\\": \\\"Food & Beverage\\\", \\\"description\\\": \\\"Makan bakso sama es teh\\\"}";

        $payload = [
            "contents" => [
                [
                    "parts" => [
                        ["text" => $prompt]
                    ]
                ]
            ]
        ];

        // Konfigurasi request cURL
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Content-Type: application/json'
        ]);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
        curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 10);
        curl_setopt($ch, CURLOPT_TIMEOUT, 30);
        
        $response = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curl_error = curl_error($ch);
        curl_close($ch);

        if ($curl_error) {
            log_message('error', 'Gemini cURL Error: ' . $curl_error);
            return false;
        }

        if ($http_code == 200) {
            $response_data = json_decode($response, true);
            
            if (isset($response_data['candidates'][0]['content']['parts'][0]['text'])) {
                $raw_json_str = $response_data['candidates'][0]['content']['parts'][0]['text'];
                
                // Sanitasi: jika Gemini mebebal membungkus output dengan markdown block \`\`\`json ... \`\`\`
                $clean_json_str = preg_replace('/\`\`\`json|\`\`\`/i', '', $raw_json_str);
                $clean_json_str = trim($clean_json_str);

                $extracted_array = json_decode($clean_json_str, true);

                if (is_array($extracted_array) && isset($extracted_array['amount'])) {
                    return $extracted_array;
                }
            }
        } else {
            log_message('error', 'Gemini API Error, HTTP Status Code: ' . $http_code . ', Response: ' . $response);
        }
        
        return false;
    }
}`
  },
  {
    name: "CodeIgniter 3 View",
    filename: "application/views/dashboard.php",
    language: "php/html",
    icon: "Layout",
    description: "View responsif berbasis Bootstrap 5 dengan form input text dan tabel riwayat interaktif.",
    code: `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Smart Money Tracker - CI3 MVC</title>
    <!-- Bootstrap 5 CSS CDN -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- Bootstrap Icons for modern elements -->
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.2/font/bootstrap-icons.css">
    
    <style>
        body {
            background-color: #f8f9fa;
            font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
            color: #2b3d51;
        }
        .navbar-brand {
            letter-spacing: 0.5px;
        }
        .card {
            border: none;
            border-radius: 16px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
            transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .card:hover {
            box-shadow: 0 8px 30px rgba(0, 0, 0, 0.08);
        }
        .badge-category {
            font-size: 0.75rem;
            padding: 6px 12px;
            border-radius: 30px;
            font-weight: 600;
        }
        .table th {
            font-weight: 600;
            text-transform: uppercase;
            font-size: 0.8rem;
            letter-spacing: 0.5px;
            color: #6c757d;
        }
        .btn-primary {
            border-radius: 10px;
            padding: 10px 24px;
            font-weight: 600;
            box-shadow: 0 4px 12px rgba(13, 110, 253, 0.2);
        }
    </style>
</head>
<body>

    <!-- Navbar -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
        <div class="container">
            <span class="navbar-brand fw-bold text-white">
                <i class="bi bi-wallet2 text-warning me-2"></i>Smart Money Tracker
            </span>
            <span class="text-white-50 small d-none d-sm-inline-block">Modul CI3 MVC & Gemini AI</span>
        </div>
    </nav>

    <!-- Content Area Container -->
    <div class="container my-5">
        
        <!-- Flash Alert Messages -->
        <?php if ($this->session->flashdata('success')): ?>
            <div class="alert alert-success alert-dismissible fade show border-0 shadow-sm rounded-4 mb-4" role="alert">
                <div class="d-flex align-items-center">
                    <i class="bi bi-check-circle-fill fs-4 me-3 text-success"></i>
                    <div>
                        <strong>Berhasil!</strong> <?= $this->session->flashdata('success'); ?>
                    </div>
                </div>
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        <?php endif; ?>

        <?php if ($this->session->flashdata('error')): ?>
            <div class="alert alert-danger alert-dismissible fade show border-0 shadow-sm rounded-4 mb-4" role="alert">
                <div class="d-flex align-items-center">
                    <i class="bi bi-exclamation-triangle-fill fs-4 me-3 text-danger"></i>
                    <div>
                        <strong>Gagal!</strong> <?= $this->session->flashdata('error'); ?>
                    </div>
                </div>
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        <?php endif; ?>

        <div class="row g-4">
            
            <!-- Left Panel: Input Text & Gemini Instructions -->
            <div class="col-lg-4">
                <div class="card p-3 p-sm-4 bg-white">
                    <h5 class="fw-bold mb-3 d-flex align-items-center text-primary">
                        <i class="bi bi-stars me-2"></i>Catat Otomatis
                    </h5>
                    <p class="text-muted small">
                        Masukkan kalimat aktivitas belanja harian Anda. AI Gemini akan memilah jumlah uang, kategori, dan deskripsi secara instan.
                    </p>
                    
                    <!-- Form input -->
                    <form action="<?= site_url('transaction/process') ?>" method="POST" class="mt-3">
                        <div class="mb-3">
                            <label class="form-label text-muted small fw-bold">Ketikan Pengeluaran Anda</label>
                            <textarea 
                                name="raw_expense_text" 
                                class="form-control border-2 rounded-3 text-dark px-3 py-2" 
                                rows="4" 
                                placeholder="Contoh: Makan siang mie ayam di depan kantor bayar 25.000 rupiah tadi jam 1..." 
                                style="resize: none;"
                                required
                            ></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary w-100 fs-6">
                            <i class="bi bi-lightning-charge-fill me-1"></i> Mulai Catat dengan AI
                        </button>
                    </form>

                    <!-- User Guide Accents -->
                    <hr class="my-4 text-black-50">
                    <div class="bg-light p-3 rounded-4 small">
                        <h6 class="fw-bold text-dark fs-7"><i class="bi bi-patch-question-fill me-1 text-primary"></i> Contoh Input Bahasa Bebas:</h6>
                        <ul class="mb-0 text-muted ps-3">
                            <li>"Beli bensin buat motor abis 150rb"</li>
                            <li>"Barusan jajan kopi starbucks dingin 55000"</li>
                            <li>"Bayar tagihan listrik bulanan 350.000 tadi pagi"</li>
                        </ul>
                    </div>
                </div>
            </div>

            <!-- Right Panel: Data Table Results (Responsive) -->
            <div class="col-lg-8">
                <div class="card p-3 p-sm-4 bg-white h-100">
                    <div class="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center mb-4 gap-2">
                        <div>
                            <h5 class="fw-bold mb-1 text-dark">
                                <i class="bi bi-clock-history text-muted me-2"></i>Riwayat Transaksi
                            </h5>
                            <p class="text-muted small mb-0">Semua data transaksi hasil parsing bahasa natural Gemini AI</p>
                        </div>
                        <span class="badge bg-primary px-3 py-2 rounded-pill shadow-sm">
                            <i class="bi bi-bar-chart-fill me-1"></i> Aktif: User 1
                        </span>
                    </div>

                    <div class="table-responsive">
                        <table class="table table-hover align-middle mb-0">
                            <thead class="table-light">
                                <tr>
                                    <th class="ps-3 border-0">Tanggal</th>
                                    <th class="border-0">Deskripsi</th>
                                    <th class="border-0">Kategori</th>
                                    <th class="text-end pe-3 border-0">Nominal</th>
                                </tr>
                            </thead>
                            <tbody>
                                <?php if (empty($transactions)): ?>
                                    <tr>
                                        <td colspan="4" class="text-center py-5 text-muted">
                                            <i class="bi bi-envelope-open fs-1 text-black-50 d-block mb-3"></i>
                                            Belum ada transaksi tersimpan. Ketik pengeluaran di samping kiri untuk mencoba!
                                        </td>
                                    </tr>
                                <?php else: ?>
                                    <?php foreach ($transactions as $tx): ?>
                                        <tr>
                                            <td class="ps-3 text-nowrap small text-muted">
                                                <?= date('d M Y, H:i', strtotime($tx['created_at'])) ?>
                                            </td>
                                            <td class="fw-medium text-dark">
                                                <?= htmlspecialchars($tx['description']) ?>
                                            </td>
                                            <td>
                                                <?php
                                                    $cat = strtolower($tx['category']);
                                                    $bg_color = 'bg-secondary';
                                                    if (strpos($cat, 'food') !== false || strpos($cat, 'makan') !== false) {
                                                        $bg_color = 'bg-success text-white';
                                                    } elseif (strpos($cat, 'transp') !== false || strpos($cat, 'bensin') !== false) {
                                                        $bg_color = 'bg-info text-dark';
                                                    } elseif (strpos($cat, 'util') !== false || strpos($cat, 'tagihan') !== false) {
                                                        $bg_color = 'bg-warning text-dark';
                                                    } elseif (strpos($cat, 'shop') !== false || strpos($cat, 'belanja') !== false) {
                                                        $bg_color = 'bg-primary text-white';
                                                    } elseif (strpos($cat, 'enter') !== false || strpos($cat, 'hibur') !== false) {
                                                        $bg_color = 'bg-danger text-white';
                                                    }
                                                ?>
                                                <span class="badge badge-category <?= $bg_color ?>">
                                                    <?= htmlspecialchars($tx['category']) ?>
                                                </span>
                                            </td>
                                            <td class="text-end pe-3 fw-bold text-danger">
                                                - Rp <?= number_format($tx['amount'], 0, ',', '.') ?>
                                            </td>
                                        </tr>
                                    <?php endforeach; ?>
                                <?php endif; ?>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

        </div>
    </div>

    <!-- Bootstrap 5 JS with Popper CDN -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>`
  }
];

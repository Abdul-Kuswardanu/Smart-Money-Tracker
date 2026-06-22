<?php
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
        $prompt = "You are an intelligent financial assistant tool. Analyze this user input text describing a daily expense: \"" . $text . "\". " .
                  "Extract: 1) the numerical amount, 2) a clear standard category, and 3) a brief descriptive item label. " .
                  "You MUST return ONLY a valid JSON object string. Do NOT output any backticks (```json), markdown format, or extra conversational text. " .
                  "Choose a standard category like: Food & Beverage, Transport, Utilities, Entertainment, Shopping, Health, Education, or Others. " .
                  "Format exactly like this example:\n" .
                  "{\"amount\": 35000, \"category\": \"Food & Beverage\", \"description\": \"Makan bakso sama es teh\"}";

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
                
                // Sanitasi: jika Gemini mebebal membungkus output dengan markdown block ```json ... ```
                $clean_json_str = preg_replace('/```json|```/i', '', $raw_json_str);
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
}

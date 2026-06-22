<!DOCTYPE html>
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
                            <li>"Beli premium buat motor abis 150rb"</li>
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
</html>

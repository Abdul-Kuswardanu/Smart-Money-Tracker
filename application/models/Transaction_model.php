<?php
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
}

const cors = require('cors');
const express = require('express');
const pool = require('./db');
const app = express();

app.use(cors());
app.use(express.json());
const PORT = 3001;

// 1. Mengambil seluruh alat
app.get("/api/alat", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM alat ORDER BY id_alat"
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Gagal mengambil seluruh alat:", error.message);
    res.status(500).json({
      message: "Terjadi kesalahan saat mengambil data alat"
    });
  }
});

// 2. Mengambil satu alat berdasarkan ID
app.get("/api/alat/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "ID alat harus berupa bilangan bulat positif"
    });
  }
  try {
    const result = await pool.query(
      "SELECT * FROM alat WHERE id_alat = $1",
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Alat tidak ditemukan"
      });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Gagal mengambil alat:", error.message);
    res.status(500).json({
      message: "Terjadi kesalahan saat mengambil data alat"
    });
  }
});

// 3. Create alat
app.post("/api/alat", async (req, res) => {
  const { id_kategori, nama_alat, kondisi, stok, lokasi } = req.body;
  if (!nama_alat || stok == null || Number(stok) < 0) {
    return res.status(400).json({ message: "Data alat tidak valid" });
  }
  try {
    const result = await pool.query(
      `INSERT INTO alat (id_kategori, nama_alat, kondisi, stok, lokasi)
       VALUES ($1, $2, $3, $4::integer, $5)
       RETURNING *`,
      [
        id_kategori ? Number(id_kategori) : null,
        String(nama_alat).trim(),
        kondisi ? String(kondisi).trim() : "Baik",
        Number(stok),
        lokasi ? String(lokasi).trim() : null
      ]
    );
    res
      .status(201)
      .json({ message: "Alat berhasil ditambahkan", data: result.rows[0] });
  } catch (error) {
    console.error("Gagal menambahkan produk:", error.message);
    res
      .status(500)
      .json({ message: "Terjadi kesalahan saat menambahkan produk" });
  }
});

// 4. Delete alat
app.delete("/api/alat/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ message: "ID alat tidak valid" });
  }
  try {
    const result = await pool.query(
      "DELETE FROM alat WHERE id_alat = $1 RETURNING *",
      [id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Alat tidak ditemukan" });
    }
    res.status(200).json({ message: "Berhasil hapus data", data: result.rows[0] });
  } catch (err) {
    console.error("Gagal menghapus alat:", err.message);
    res.status(500).json({ message: err.message });
  }
});

// 5. Edit alat
app.put("/api/alat/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { id_kategori, nama_alat, kondisi, stok, lokasi } = req.body;
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ message: "ID alat tidak valid" });
  }
  try {
    const result = await pool.query(
      `UPDATE alat
       SET id_kategori = $1, nama_alat = $2, kondisi = $3, stok = $4, lokasi = $5
       WHERE id_alat = $6
       RETURNING *`,
      [
        id_kategori ? Number(id_kategori) : null,
        String(nama_alat).trim(),
        kondisi ? String(kondisi).trim() : "Baik",
        Number(stok),
        lokasi ? String(lokasi).trim() : null,
        id
      ]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Alat tidak ditemukan" });
    }
    res
      .status(200)
      .json({ message: "Alat berhasil diperbarui", data: result.rows[0] });
  } catch (error) {
    console.error("Gagal memperbarui alat:", error.message);
    res
      .status(500)
      .json({ message: "Terjadi kesalahan saat memperbarui alat" });
  }
});

// 6. Mengambil seluruh kategori alat
app.get("/api/kategori_alat", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM kategori_alat ORDER BY id_kategori"
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Gagal mengambil seluruh kategori alat:", error.message);
    res.status(500).json({
      message: "Terjadi kesalahan saat mengambil data kategori alat"
    });
  }
});

// 7. Mengambil satu kategori alat berdasarkan ID
app.get("/api/kategori_alat/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "ID kategori alat harus berupa bilangan bulat positif"
    });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM kategori_alat WHERE id_kategori = $1",
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Kategori alat tidak ditemukan"
      });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Gagal mengambil kategori:", error.message);
    res.status(500).json({
      message: "Terjadi kesalahan saat mengambil data kategori"
    });
  }
});

// Create kategori alat
app.post("/api/kategori_alat", async (req, res) => {
  const { nama_kategori } = req.body;
  if (!nama_kategori || typeof nama_kategori !== "string" || !nama_kategori.trim()) {
    return res.status(400).json({ message: "Data kategori alat tidak valid" });
  }
  try {
    const result = await pool.query(
      `INSERT INTO kategori_alat (nama_kategori, deskripsi)
       VALUES ($1, $2)
       RETURNING *`,
      [nama_kategori.trim(), req.body.deskripsi?.trim() || null]
    );
    res.status(201).json({
      message: "Kategori alat berhasil ditambahkan",
      data: result.rows[0]
    });
  } catch (error) {
    console.error("Gagal menambahkan kategori alat:", error.message);
    res.status(500).json({
      message: "Terjadi kesalahan saat menambahkan kategori alat"
    });
  }
});

// Delete kategori alat
app.delete("/api/kategori_alat/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ message: "ID kategori alat tidak valid" });
  }
  try {
    const result = await pool.query(
      "DELETE FROM kategori_alat WHERE id_kategori = $1 RETURNING *",
      [id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Kategori alat tidak ditemukan" });
    }
    res.status(200).json({
      message: "Berhasil hapus data kategori alat",
      data: result.rows[0]
    });
  } catch (error) {
    console.error("Gagal menghapus kategori alat:", error.message);
    res.status(500).json({
      message: "Terjadi kesalahan saat menghapus data kategori alat"
    });
  }
});

// 8. Mengambil seluruh data peminjaman
app.get("/api/peminjaman", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT peminjaman.*, alat.nama_alat
       FROM peminjaman
       LEFT JOIN alat ON peminjaman.id_alat = alat.id_alat
       ORDER BY peminjaman.id_peminjaman`
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Gagal mengambil seluruh peminjaman:", error.message);
    res.status(500).json({
      message: "Terjadi kesalahan saat mengambil data peminjaman"
    });
  }
});

// 9. Mengambil satu data peminjaman berdasarkan ID
app.get("/api/peminjaman/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "ID peminjaman harus berupa bilangan bulat positif"
    });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM peminjaman WHERE id_peminjaman = $1",
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Peminjaman tidak ditemukan"
      });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Gagal mengambil peminjaman:", error.message);
    res.status(500).json({
      message: "Terjadi kesalahan saat mengambil data peminjaman"
    });
  }
});

// 10. Create peminjaman (tanpa input tanggal_kembali; otomatis status 'Dipinjam' & tanggal_kembali NULL)
app.post("/api/peminjaman", async (req, res) => {
  const { id_alat, nama_peminjam, kelas, tanggal_pinjam, jumlah } = req.body;
  if (
    !id_alat ||
    !nama_peminjam ||
    !String(nama_peminjam).trim() ||
    !kelas ||
    !String(kelas).trim() ||
    !tanggal_pinjam ||
    jumlah == null ||
    Number(jumlah) <= 0
  ) {
    return res.status(400).json({
      message: "Data peminjaman tidak valid"
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO peminjaman
        (id_alat, nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah, status)
       VALUES ($1, $2, $3, $4, NULL, $5, 'Dipinjam')
       RETURNING *`,
      [
        Number(id_alat),
        String(nama_peminjam).trim(),
        String(kelas).trim(),
        tanggal_pinjam,
        Number(jumlah)
      ]
    );
    res.status(201).json({
      message: "Peminjaman berhasil ditambahkan",
      data: result.rows[0]
    });
  } catch (error) {
    console.error("Gagal menambahkan peminjaman:", error.message);
    res.status(500).json({
      message: error.message || "Terjadi kesalahan saat menambahkan peminjaman"
    });
  }
});

// 11. Kembalikan barang (tanggal_kembali otomatis hari ini; jika selisih > 2 hari -> 'Terlambat', selain itu 'Dikembalikan')
app.patch("/api/peminjaman/:id/kembalikan", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ message: "ID peminjaman tidak valid" });
  }

  try {
    const existing = await pool.query(
      "SELECT * FROM peminjaman WHERE id_peminjaman = $1",
      [id]
    );
    if (existing.rows.length === 0) {
      return res.status(404).json({ message: "Peminjaman tidak ditemukan" });
    }

    const result = await pool.query(
      `UPDATE peminjaman
       SET tanggal_kembali = CURRENT_DATE,
           status = CASE
             WHEN (CURRENT_DATE - tanggal_pinjam) > 2 THEN 'Terlambat'::status_kembali
             ELSE 'Dikembalikan'::status_kembali
           END
       WHERE id_peminjaman = $1
       RETURNING *`,
      [id]
    );

    const updated = result.rows[0];
    res.status(200).json({
      message: `Barang berhasil dikembalikan (Status: ${updated.status})`,
      data: updated
    });
  } catch (error) {
    console.error("Gagal mengembalikan barang:", error.message);
    res.status(500).json({
      message: error.message || "Terjadi kesalahan saat mengembalikan barang"
    });
  }
});

// 12. Edit peminjaman
app.put("/api/peminjaman/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { id_alat, nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah, status } = req.body;
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ message: "ID peminjaman tidak valid" });
  }
  if (
    !id_alat ||
    !nama_peminjam ||
    !String(nama_peminjam).trim() ||
    !kelas ||
    !String(kelas).trim() ||
    !tanggal_pinjam ||
    jumlah == null ||
    Number(jumlah) <= 0 ||
    !status
  ) {
    return res.status(400).json({ message: "Data edit peminjaman tidak valid" });
  }

  const tglKembaliFix = tanggal_kembali ? tanggal_kembali : null;

  try {
    const result = await pool.query(
      `UPDATE peminjaman
       SET id_alat = $1,
           nama_peminjam = $2,
           kelas = $3,
           tanggal_pinjam = $4,
           tanggal_kembali = $5,
           jumlah = $6,
           status = $7::status_kembali
       WHERE id_peminjaman = $8
       RETURNING *`,
      [
        Number(id_alat),
        String(nama_peminjam).trim(),
        String(kelas).trim(),
        tanggal_pinjam,
        tglKembaliFix,
        Number(jumlah),
        status,
        id
      ]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Peminjaman tidak ditemukan" });
    }
    res.status(200).json({
      message: "Peminjaman berhasil diperbarui",
      data: result.rows[0]
    });
  } catch (error) {
    console.error("Gagal memperbarui peminjaman:", error.message);
    res.status(500).json({
      message: error.message || "Terjadi kesalahan saat memperbarui peminjaman"
    });
  }
});

// 13. Delete peminjaman
app.delete("/api/peminjaman/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ message: "ID peminjaman tidak valid" });
  }
  try {
    const result = await pool.query(
      "DELETE FROM peminjaman WHERE id_peminjaman = $1 RETURNING *",
      [id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Peminjaman tidak ditemukan" });
    }
    res.status(200).json({
      message: "Berhasil hapus data peminjaman",
      data: result.rows[0]
    });
  } catch (error) {
    console.error("Gagal menghapus peminjaman:", error.message);
    res.status(500).json({
      message: "Terjadi kesalahan saat menghapus data peminjaman"
    });
  }
});

app.listen(PORT, (err) => {
  if (err) throw err;
  console.log(`Server berjalan di port ${PORT}`);
});
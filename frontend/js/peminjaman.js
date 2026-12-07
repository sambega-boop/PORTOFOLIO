// Navigasi halaman: Fungsi untuk mengarahkan (redirect) browser ke halaman HTML lain saat dipanggil
const Dashboard = () => (window.location.href = "dasbord.html");
const kategori = () => (window.location.href = "kategori.html");
const alat = () => (window.location.href = "alat.html");
const peminjaman = () => (window.location.href = "peminjaman.html");

// Konfigurasi Endpoint API: Alamat URL server backend untuk peminjaman dan data alat
const API_PEMINJAMAN = "http://localhost:3001/api/peminjaman";
const API_ALAT = "http://localhost:3001/api/alat";

// Variabel Global: Menyimpan daftar data peminjaman, daftar alat, dan status form (sedang edit/tambah baru)
let listPeminjaman = [];
let listAlat = [];
let editingId = null;
let addingNew = false;

// Fungsi utilitas untuk mencegah celah keamanan XSS dengan mengubah karakter khusus HTML menjadi aman
const esc = (t) =>
    String(t ?? "").replace(/[&<>"']/g, (m) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[m]));

// Fungsi pembuat gaya CSS inline untuk tombol agar seragam dan rapi
const btnStyle = (bg) =>
    `style="background:${bg};color:#fff;padding:4px 10px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer"`;

// Fungsi shorthand untuk mengambil nilai (value) dari elemen input HTML berdasarkan ID serta menghapus spasi berlebih
const val = (id) => document.getElementById(id)?.value.trim();

// Fungsi untuk memformat tanggal agar hanya menampilkan bagian tahun-bulan-hari (YYYY-MM-DD)
function formatTanggal(tgl) {
    if (!tgl) return "-";
    return String(tgl).slice(0, 10);
}

// Fungsi untuk mendapatkan tanggal hari ini dalam format standar ISO (YYYY-MM-DD)
function todayISO() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// Fungsi untuk membuat elemen pilihan alat (dropdown <select> atau input angka jika data alat kosong)
function alatInputHtml(prefix, selectedId = "") {
    if (listAlat.length > 0) {
        const opts = listAlat
            .map((a) => `<option value="${esc(a.id_alat)}" ${Number(a.id_alat) === Number(selectedId) ? "selected" : ""}>${esc(a.id_alat)} - ${esc(a.nama_alat)}</option>`)
            .join("");
        return `<select id="${prefix}-alat" class="w-full rounded border px-2 py-1 text-center bg-white">${opts}</select>`;
    }
    return `<input id="${prefix}-alat" type="number" min="1" value="${esc(selectedId)}" placeholder="ID Alat" class="w-20 rounded border px-2 py-1 text-center bg-white">`;
}

// Fungsi untuk menghasilkan baris tabel dalam bentuk form input ketika menambah atau mengedit data peminjaman
function formRowHtml(prefix, item = {}) {
    const isAdd = prefix === "add";
    const tglPinjam = isAdd
        ? todayISO()
        : (formatTanggal(item.tanggal_pinjam) === "-" ? "" : formatTanggal(item.tanggal_pinjam));
    const tglKembali = formatTanggal(item.tanggal_kembali) === "-" ? "" : formatTanggal(item.tanggal_kembali);

    return `
        <tr class="bg-indigo-50">
            <td class="p-2 text-slate-400">${item.id_peminjaman ? esc(item.id_peminjaman) : "Baru"}</td>
            <td class="p-2"><input id="${prefix}-nama" type="text" value="${esc(item.nama_peminjam ?? "")}" placeholder="Nama peminjam" class="w-full rounded border px-2 py-1 text-center bg-white"></td>
            <td class="p-2"><input id="${prefix}-kelas" type="text" value="${esc(item.kelas ?? "")}" placeholder="Kelas" class="w-24 rounded border px-2 py-1 text-center bg-white"></td>
            <td class="p-2">${alatInputHtml(prefix, item.id_alat ?? listAlat[0]?.id_alat ?? "")}</td>
            <td class="p-2"><input id="${prefix}-tgl-pinjam" type="date" value="${esc(tglPinjam)}" class="rounded border px-2 py-1 text-center bg-white"></td>
            <td class="p-2">${isAdd
                ? `<span class="text-slate-400">-</span>`
                : `<input id="${prefix}-tgl-kembali" type="date" value="${esc(tglKembali)}" class="rounded border px-2 py-1 text-center bg-white">`
            }</td>
            <td class="p-2"><input id="${prefix}-jumlah" type="number" min="1" value="${esc(item.jumlah ?? 1)}" placeholder="Jumlah" class="w-16 rounded border px-2 py-1 text-center bg-white"></td>
            <td class="p-2">${isAdd
                ? `<span class="font-semibold text-blue-700">Dipinjam</span>`
                : `<select id="${prefix}-status" class="rounded border px-2 py-1 text-center bg-white">
                    <option value="Dipinjam" ${item.status === "Dipinjam" ? "selected" : ""}>Dipinjam</option>
                    <option value="Dikembalikan" ${item.status === "Dikembalikan" ? "selected" : ""}>Dikembalikan</option>
                    <option value="Terlambat" ${item.status === "Terlambat" ? "selected" : ""}>Terlambat</option>
                   </select>`
            }</td>
            <td class="p-2">
                <!-- Wadah tombol aksi (Simpan & Batal) diatur agar berjejer rapi secara horizontal -->
                <div style="display:inline-flex;gap:6px">
                    <button type="button" data-act="${isAdd ? "simpan-baru" : "simpan"}" data-id="${esc(item.id_peminjaman ?? "")}" ${btnStyle("#16a34a")}>Simpan</button>
                    <button type="button" data-act="batal" data-id="${esc(item.id_peminjaman ?? "")}" ${btnStyle("#64748b")}>Batal</button>
                </div>
            </td>
        </tr>`;
}

// Fungsi utama untuk merender dan menampilkan daftar data peminjaman ke dalam tabel HTML
function tampilPeminjaman() {
    const tabel = document.getElementById("tabelpeminjaman");
    const addRow = addingNew ? formRowHtml("add") : "";

    // Jika data kosong dan form tambah belum aktif, tampilkan pesan kosong
    if (!listPeminjaman.length && !addingNew) {
        tabel.innerHTML = `<tr><td colspan="9" class="p-6 text-center text-slate-500">Belum ada data peminjaman.</td></tr>`;
        return;
    }

    // Mapping data peminjaman menjadi baris-baris HTML tabel
    const rows = listPeminjaman.map((p) => {
        const id = esc(p.id_peminjaman);
        if (String(p.id_peminjaman) === String(editingId)) return formRowHtml(`edit-${id}`, p);

        // Tombol khusus "Kembalikan" hanya muncul jika status barang masih "Dipinjam"
        const tombolKembalikan = p.status === "Dipinjam"
            ? `<button type="button" data-act="kembalikan" data-id="${id}" ${btnStyle("#16a34a")}>Kembalikan</button>`
            : "";

        return `
            <tr class="hover:bg-slate-50">
                <td class="p-3">${id}</td>
                <td class="p-3 font-semibold">${esc(p.nama_peminjam)}</td>
                <td class="p-3">${esc(p.kelas)}</td>
                <td class="p-3">${esc(p.nama_alat ?? p.id_alat)}</td>
                <td class="p-3">${esc(formatTanggal(p.tanggal_pinjam))}</td>
                <td class="p-3">${esc(formatTanggal(p.tanggal_kembali))}</td>
                <td class="p-3">${esc(p.jumlah)}</td>
                <td class="p-3 font-semibold">${esc(p.status)}</td>
                <td class="p-3">
                    <!-- Wadah tombol aksi (Kembalikan & Edit) diatur dengan display:inline-flex agar berjejer ke samping -->
                    <div style="display:inline-flex;gap:8px;flex-wrap:wrap;justify-content:center">
                        ${tombolKembalikan}
                        <button type="button" data-act="edit" data-id="${id}" ${btnStyle("#f59e0b")}>Edit</button>
                    </div>
                </td>
            </tr>`;
    }).join("");

    tabel.innerHTML = addRow + rows;
}

// Fungsi untuk mengambil dan memvalidasi nilai input form sebelum dikirim ke server
function ambilPayload(prefix, isAdd = false) {
    const payload = {
        id_alat: Number(val(`${prefix}-alat`)),
        nama_peminjam: val(`${prefix}-nama`),
        kelas: val(`${prefix}-kelas`),
        tanggal_pinjam: val(`${prefix}-tgl-pinjam`),
        jumlah: Number(val(`${prefix}-jumlah`))
    };

    if (!isAdd) {
        const tglKembali = val(`${prefix}-tgl-kembali`);
        payload.tanggal_kembali = tglKembali ? tglKembali : null;
        payload.status = val(`${prefix}-status`);
    }

    // Validasi data: pastikan field penting terisi dan jumlah minimal 1
    if (!payload.id_alat || !payload.nama_peminjam || !payload.kelas || !payload.tanggal_pinjam || !payload.jumlah || payload.jumlah <= 0) {
        alert("Nama peminjam, kelas, alat, tanggal pinjam, dan jumlah (minimal 1) wajib diisi.");
        return null;
    }

    return payload;
}

// Fungsi Asinkron: Mengirim request POST ke server untuk menyimpan data peminjaman baru
async function simpanBaru() {
    const payload = ambilPayload("add", true);
    if (!payload) return;

    try {
        const res = await fetch(API_PEMINJAMAN, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || "Gagal menambahkan data peminjaman.");
        addingNew = false;
        await loadPeminjaman(); // Muat ulang data setelah berhasil
    } catch (err) {
        alert(err.message || "Gagal menambahkan data peminjaman.");
    }
}

// Fungsi Asinkron: Mengirim request PUT ke server untuk memperbarui data peminjaman yang diedit
async function simpanEdit(id) {
    const payload = ambilPayload(`edit-${id}`, false);
    if (!payload) return;

    try {
        const res = await fetch(`${API_PEMINJAMAN}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || "Gagal mengupdate data peminjaman.");
        editingId = null;
        await loadPeminjaman(); // Muat ulang data setelah berhasil
    } catch (err) {
        alert(err.message || "Gagal mengupdate data peminjaman.");
    }
}

// Fungsi Asinkron: Mengirim request PATCH untuk mengubah status peminjaman menjadi dikembalikan
async function kembalikanBarang(id) {
    try {
        const res = await fetch(`${API_PEMINJAMAN}/${id}/kembalikan`, {
            method: "PATCH"
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || "Gagal mengembalikan barang.");
        await loadPeminjaman(); // Muat ulang data setelah berhasil
    } catch (err) {
        alert(err.message || "Gagal mengembalikan barang.");
    }
}

// Event Listener: Tombol untuk membuka form tambah data peminjaman baru
document.getElementById("bukaTambahBtn")?.addEventListener("click", () => {
    editingId = null;
    addingNew = true;
    tampilPeminjaman();
});

// Event Delegation: Menangani klik tombol di dalam tabel peminjaman (Edit, Batal, Simpan, Kembalikan)
document.getElementById("tabelpeminjaman")?.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const { act, id } = btn.dataset;
    if (act === "edit") { addingNew = false; editingId = id; tampilPeminjaman(); }
    else if (act === "batal") { editingId = null; addingNew = false; tampilPeminjaman(); }
    else if (act === "simpan-baru") simpanBaru();
    else if (act === "simpan") simpanEdit(id);
    else if (act === "kembalikan") kembalikanBarang(id);
});

// Fungsi Asinkron: Mengambil daftar data alat dari server untuk dropdown form
async function loadAlat() {
    try {
        const data = await (await fetch(API_ALAT)).json();
        listAlat = Array.isArray(data) ? data : [];
    } catch (err) {
        console.error("Error load alat", err);
    }
}

// Fungsi Asinkron: Mengambil daftar data peminjaman dari server API
async function loadPeminjaman() {
    try {
        const res = await fetch(API_PEMINJAMAN);
        const data = await res.json();
        listPeminjaman = Array.isArray(data) ? data : (data.data || []);
    } catch (err) {
        console.error("Error load peminjaman", err);
    }
    tampilPeminjaman(); // Render ulang tabel setelah data didapatkan
}

// IIFE (Immediately Invoked Function Expression): Memuat data alat dan peminjaman secara berurutan saat halaman dibuka
(async () => {
    await loadAlat();
    await loadPeminjaman();
})();
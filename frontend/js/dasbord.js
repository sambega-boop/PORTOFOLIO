const API_BASE = "http://localhost:3001/api";

function tampilkanAlertDashboard(pesan) {
    const alertBox = document.getElementById("alertDashboard");
    if (!alertBox) return;
    alertBox.textContent = pesan;
    alertBox.className = "mb-6 p-4 rounded-lg bg-red-600 text-white font-semibold shadow block";
}

async function fetchJsonAman(url) {
    const res = await fetch(url);
    if (!res.ok) {
        throw new Error(`Gagal mengambil data dari ${url} (HTTP ${res.status})`);
    }
    const data = await res.json();
    return Array.isArray(data) ? data : (data.data || []);
}

async function loadDashboard() {
    try {
        const [kategoriList, alatList, peminjamanList] = await Promise.all([
            fetchJsonAman(`${API_BASE}/kategori_alat`),
            fetchJsonAman(`${API_BASE}/alat`),
            fetchJsonAman(`${API_BASE}/peminjaman`).catch(() => [])
        ]);

        const totalKategori = kategoriList.length;
        const totalJenisAlat = alatList.length;
        const totalStok = alatList.reduce((sum, item) => sum + (Number(item.stok) || 0), 0);
        const sedangDipinjam = peminjamanList.filter((item) => item.status === "Dipinjam").length;

        document.getElementById("statKategori").textContent = totalKategori;
        document.getElementById("statProduk").textContent = totalJenisAlat;
        document.getElementById("statStok").textContent = totalStok;
        document.getElementById("statDipinjam").textContent = sedangDipinjam;
    } catch (err) {
        console.error("Gagal memuat dashboard:", err);
        tampilkanAlertDashboard("Tidak dapat terhubung ke server backend di port 3001. Pastikan server Node.js sedang berjalan.");
    }
}

document.addEventListener("DOMContentLoaded", loadDashboard);
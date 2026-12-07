const Dashboard = () => (window.location.href = "dasbord.html");
const kategori = () => (window.location.href = "kategori.html");
const alat = () => (window.location.href = "alat.html");
const peminjaman = () => (window.location.href = "peminjaman.html");

const API_KATEGORI = "http://localhost:3001/api/kategori_alat";
let listKategori = [];
let addingNew = false;

const esc = (t) =>
    String(t ?? "").replace(/[&<>"']/g, (m) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[m]));

const btnStyle = (bg) =>
    `style="background:${bg};color:#fff;padding:4px 10px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer"`;

const val = (id) => document.getElementById(id)?.value.trim();

function formRowHtml() {
    return `
        <tr class="bg-indigo-50">
            <td class="p-2 text-slate-400">Baru</td>
            <td class="p-2"><input id="add-nama" type="text" placeholder="Nama kategori" class="w-full rounded border px-2 py-1 text-center"></td>
            <td class="p-2"><input id="add-desk" type="text" placeholder="Deskripsi" class="w-full rounded border px-2 py-1 text-center"></td>
            <td class="p-2">
                <div style="display:inline-flex;gap:6px">
                    <button type="button" data-act="simpan-baru" ${btnStyle("#16a34a")}>Simpan</button>
                    <button type="button" data-act="batal" ${btnStyle("#64748b")}>Batal</button>
                </div>
            </td>
        </tr>`;
}

function tampilKategori() {
    const tabel = document.getElementById("tabelkategori");
    if (!tabel) return;

    const addRow = addingNew ? formRowHtml() : "";

    if (!listKategori.length && !addingNew) {
        tabel.innerHTML = `<tr><td colspan="4" class="p-6 text-center text-slate-500">Belum ada Kategori.</td></tr>`;
        return;
    }

    const rows = listKategori.map((k, i) => {
        const id = esc(k.id_kategori);
        return `
            <tr class="hover:bg-slate-50">
                <td class="p-3">${i + 1}</td>
                <td class="p-3 font-semibold">${esc(k.nama_kategori)}</td>
                <td class="p-3">${esc(k.deskripsi)}</td>
                <td class="p-3">
                    <div style="display:inline-flex;gap:8px">
                        <button type="button" data-act="hapus" data-id="${id}" ${btnStyle("#e11d48")}>Hapus</button>
                    </div>
                </td>
            </tr>`;
    }).join("");

    tabel.innerHTML = addRow + rows;
}

function ambilPayload() {
    const payload = {
        nama_kategori: val("add-nama"),
        deskripsi: val("add-desk")
    };
    if (!payload.nama_kategori) {
        alert("Nama kategori wajib diisi.");
        return null;
    }
    return payload;
}

async function simpanBaru() {
    const payload = ambilPayload();
    if (!payload) return;

    try {
        const res = await fetch(API_KATEGORI, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error();
        addingNew = false;
        await loadKategori();
    } catch {
        alert("Gagal menambahkan data kategori.");
    }
}

async function hapusKategori(id) {
    if (!confirm("Apakah anda yakin ingin menghapus data kategori ini?")) return;
    try {
        const res = await fetch(`${API_KATEGORI}/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error();
        await loadKategori();
    } catch {
        alert("Gagal menghapus data kategori.");
    }
}

function bukaFormKategori() {
    addingNew = true;
    tampilKategori();
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("btnBukaModal")?.addEventListener("click", bukaFormKategori);

    document.getElementById("tabelkategori")?.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-act]");
        if (!btn) return;
        const { act, id } = btn.dataset;
        if (act === "batal") { addingNew = false; tampilKategori(); }
        else if (act === "simpan-baru") simpanBaru();
        else if (act === "hapus") hapusKategori(id);
    });

    loadKategori();
});

async function loadKategori() {
    try {
        const res = await fetch(API_KATEGORI);
        const data = await res.json();
        listKategori = Array.isArray(data) ? data : (Array.isArray(data.data) ? data.data : []);
    } catch (err) {
        console.error("Error load kategori", err);
        listKategori = [];
    }
    tampilKategori();
}
const Dashboard = () => (window.location.href = "dasbord.html");
const kategori = () => (window.location.href = "kategori.html");
const alat = () => (window.location.href = "alat.html");
const peminjaman = () => (window.location.href = "peminjaman.html");

const API_ALAT = "http://localhost:3001/api/alat";
const API_KATEGORI = "http://localhost:3001/api/kategori_alat";
let listAlat = [];
let listKategori = [];
let editingId = null;
let addingNew = false;

const esc = (t) =>
    String(t ?? "").replace(/[&<>"']/g, (m) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[m]));

const btnStyle = (bg) =>
    `style="background:${bg};color:#fff;padding:4px 10px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer"`;

const val = (id) => document.getElementById(id)?.value.trim();

const getNamaKategori = (item) => {
    if (item.nama_kategori) return item.nama_kategori;
    if (item.kategori?.nama_kategori) return item.kategori.nama_kategori;
    const found = listKategori.find(
        (kat) => String(kat.id_kategori ?? kat.id) === String(item.id_kategori)
    );
    return found ? (found.nama_kategori ?? found.nama) : item.id_kategori;
};

function opsiKategoriHtml(selectedId) {
    const options = listKategori.map((kat) => {
        const idKat = kat.id_kategori ?? kat.id;
        const namaKat = kat.nama_kategori ?? kat.nama ?? idKat;
        const selected = String(idKat) === String(selectedId) ? " selected" : "";
        return `<option value="${esc(idKat)}"${selected}>${esc(namaKat)}</option>`;
    }).join("");
    return `<option value="">Pilih kategori</option>${options}`;
}

function formRowHtml(prefix, item = {}) {
    return `
        <tr class="bg-indigo-50">
            <td class="p-2 text-slate-400">${item.id_alat ? esc(item.id_alat) : "Baru"}</td>
            <td class="p-2"><select id="${prefix}-kat" class="w-full rounded border px-2 py-1 text-center">${opsiKategoriHtml(item.id_kategori)}</select></td>
            <td class="p-2"><input id="${prefix}-nama" type="text" value="${esc(item.nama_alat ?? "")}" placeholder="Nama alat" class="w-full rounded border px-2 py-1 text-center"></td>
            <td class="p-2"><input id="${prefix}-kond" type="text" value="${esc(item.kondisi ?? "Baik")}" placeholder="Kondisi" class="w-28 rounded border px-2 py-1 text-center"></td>
            <td class="p-2"><input id="${prefix}-stok" type="number" value="${esc(item.stok ?? 1)}" placeholder="Stok" class="w-20 rounded border px-2 py-1 text-center"></td>
            <td class="p-2"><input id="${prefix}-lok" type="text" value="${esc(item.lokasi ?? "")}" placeholder="Lokasi" class="w-full rounded border px-2 py-1 text-center"></td>
            <td class="p-2">
                <div style="display:inline-flex;gap:6px">
                    <button type="button" data-act="${prefix === "add" ? "simpan-baru" : "simpan"}" data-id="${esc(item.id_alat ?? "")}" ${btnStyle("#16a34a")}>Simpan</button>
                    <button type="button" data-act="batal" data-id="${esc(item.id_alat ?? "")}" ${btnStyle("#64748b")}>Batal</button>
                </div>
            </td>
        </tr>`;
}

function tampilAlat() {
    const tabel = document.getElementById("tabelalat");
    const addRow = addingNew ? formRowHtml("add") : "";

    if (!listAlat.length && !addingNew) {
        tabel.innerHTML = `<tr><td colspan="7" class="p-6 text-center text-slate-500">Belum ada Alat.</td></tr>`;
        return;
    }

    const rows = listAlat.map((k) => {
        const id = esc(k.id_alat);
        if (String(k.id_alat) === String(editingId)) return formRowHtml(`edit-${id}`, k);

        return `
            <tr class="hover:bg-slate-50">
                <td class="p-3">${id}</td>
                <td class="p-3">${esc(getNamaKategori(k))}</td>
                <td class="p-3 font-semibold">${esc(k.nama_alat)}</td>
                <td class="p-3">${esc(k.kondisi)}</td>
                <td class="p-3">${esc(k.stok)}</td>
                <td class="p-3">${esc(k.lokasi)}</td>
                <td class="p-3">
                    <div style="display:inline-flex;gap:8px">
                        <button type="button" data-act="edit" data-id="${id}" ${btnStyle("#f59e0b")}>Edit</button>
                        <button type="button" data-act="hapus" data-id="${id}" ${btnStyle("#e11d48")}>Hapus</button>
                    </div>
                </td>
            </tr>`;
    }).join("");

    tabel.innerHTML = addRow + rows;
}

function ambilPayload(prefix) {
    const payload = {
        id_kategori: Number(val(`${prefix}-kat`)),
        nama_alat: val(`${prefix}-nama`),
        kondisi: val(`${prefix}-kond`),
        stok: Number(val(`${prefix}-stok`)),
        lokasi: val(`${prefix}-lok`)
    };
    if (!payload.id_kategori || !payload.nama_alat || !payload.kondisi || !payload.lokasi) {
        alert("ID kategori, nama alat, kondisi, dan lokasi wajib diisi.");
        return null;
    }
    return payload;
}

async function simpanBaru() {
    const payload = ambilPayload("add");
    if (!payload) return;

    try {
        const res = await fetch(API_ALAT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error();
        addingNew = false;
        await loadAlat();
    } catch {
        alert("Gagal menambahkan data alat.");
    }
}

async function simpanEdit(id) {
    const payload = ambilPayload(`edit-${id}`);
    if (!payload) return;

    try {
        const res = await fetch(`${API_ALAT}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error();
        editingId = null;
        await loadAlat();
    } catch {
        alert("Gagal mengupdate data alat.");
    }
}

async function hapusAlat(id) {
    if (!confirm("Apakah anda yakin ingin menghapus data alat ini?")) return;
    try {
        const res = await fetch(`${API_ALAT}/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error();
        if (String(editingId) === String(id)) editingId = null;
        await loadAlat();
    } catch {
        alert("Gagal menghapus data alat.");
    }
}

document.getElementById("btnBukaModal")?.addEventListener("click", () => {
    editingId = null;
    addingNew = true;
    tampilAlat();
});

document.getElementById("tabelalat")?.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const { act, id } = btn.dataset;
    if (act === "edit") { addingNew = false; editingId = id; tampilAlat(); }
    else if (act === "batal") { editingId = null; addingNew = false; tampilAlat(); }
    else if (act === "simpan-baru") simpanBaru();
    else if (act === "simpan") simpanEdit(id);
    else if (act === "hapus") hapusAlat(id);
});

async function loadAlat() {
    try {
        const [dataAlat, dataKategori] = await Promise.all([
            fetch(API_ALAT).then((r) => r.json()),
            fetch(API_KATEGORI).then((r) => r.json()).catch(() => [])
        ]);
        listAlat = Array.isArray(dataAlat) ? dataAlat : [];
        listKategori = Array.isArray(dataKategori)
            ? dataKategori
            : Array.isArray(dataKategori?.data)
                ? dataKategori.data
                : [];
    } catch (err) {
        console.error("Error load alat", err);
    }
    tampilAlat();
}

loadAlat();
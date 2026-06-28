/* ================================
   JAVASCRIPT — SIKMA
   Sistem Informasi Klinik Mahasiswa
   Natasya Marpaung | 241121269 | SI-B Pagi
   DOM, Event Handling, CRUD, localStorage
   ================================ */

// ════════════════════════════════
// HELPERS (Fungsi Pembantu)
// ════════════════════════════════
// Format tanggal ke format "DD MMMM YYYY" (contoh: "12 Januari 2024")
// Fungsi ini digunakan untuk menampilkan tanggal dengan format yang lebih user-friendly di tabel riwayat
// Input: String tanggal dalam format "YYYY-MM-DD" (contoh: "2024-01-12")
// Output: String tanggal dalam format "DD MMMM YYYY" (contoh: "12 Januari 2024")
function formatTanggal(dateStr) {
    const bulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    const d = new Date(dateStr);
    return d.getDate() + ' ' + bulan[d.getMonth()] + ' ' + d.getFullYear();
}

// ════════════════════════════════
// DATA LAYER (localStorage)
// ════════════════════════════════
// Fungsi untuk mengambil data dari localStorage
function getData() {
    const raw = localStorage.getItem('sikma_data'); // 'sikma_data' adalah key yang digunakan untuk menyimpan data pendaftaran di localStorage
    return raw ? JSON.parse(raw) : []; // Jika data ada, parse dari JSON; jika tidak, kembalikan array kosong
}

function saveData(data) {
    localStorage.setItem('sikma_data', JSON.stringify(data)); // Simpan data ke localStorage dalam format JSON string
}

// ════════════════════════════════
// FORM HANDLING (TAMBAH & UBAH)
// ════════════════════════════════
function initForm() {
    const form = document.getElementById('formPengajuan'); // 'formPengajuan' adalah id dari elemen form di halaman daftar.html
    if (!form) return; // Jika form tidak ditemukan, keluar dari fungsi

    const urlParams = new URLSearchParams(window.location.search); // Ambil parameter URL untuk mengecek apakah ada parameter 'edit' yang menandakan mode edit
    const editId = urlParams.get('edit'); // Ambil nilai parameter 'edit' yang berisi id dari item yang akan diedit
    let editMode = false; // Flag untuk menandakan apakah form dalam mode edit atau tambah baru

    // Pre-fill data lama ke dalam form jika mode edit
    if (editId) { // Jika ada parameter 'edit', berarti kita dalam mode edit, maka kita perlu mengambil data yang akan diedit dan mengisi form dengan data tersebut
        const data = getData(); // Ambil semua data dari localStorage untuk mencari item yang akan diedit berdasarkan id
        const itemToEdit = data.find(function (item) { return item.id == editId; }); // Cari item yang memiliki id yang sama dengan editId, jika ditemukan maka itemToEdit akan berisi data item tersebut, jika tidak ditemukan maka itemToEdit akan bernilai undefined

        if (itemToEdit) { // Jika item yang akan diedit ditemukan, maka kita isi form dengan data dari item tersebut
            editMode = true; // Set flag editMode menjadi true karena kita berada dalam mode edit
            document.getElementById('nama').value = itemToEdit.nama || ''; // Isi field nama dengan nilai dari itemToEdit.nama, jika itemToEdit.nama tidak ada maka isi dengan string kosong
            document.getElementById('nim').value = itemToEdit.nim || '';
            const prodiEl = document.getElementById('prodi'); // Ambil elemen select prodi untuk mengisi nilai yang sesuai dengan data yang akan diedit
            if (prodiEl && itemToEdit.prodi) prodiEl.value = itemToEdit.prodi; // Jika elemen prodi ditemukan dan itemToEdit.prodi memiliki nilai, maka set nilai prodiEl.value dengan itemToEdit.prodi
            const layananEl = document.getElementById('layanan');
            if (layananEl && itemToEdit.layanan) layananEl.value = itemToEdit.layanan;
            document.getElementById('tanggal').value = itemToEdit.tanggal || '';
            document.getElementById('keterangan').value = itemToEdit.keterangan || '';

            const btnSubmit = form.querySelector('button[type="submit"]'); // Ambil tombol submit dari form untuk mengubah teksnya menjadi "Simpan Perubahan" jika dalam mode edit
            if (btnSubmit) btnSubmit.innerHTML = '✏️ Simpan Perubahan'; // Ubah teks tombol submit untuk memberikan indikasi kepada pengguna bahwa mereka sedang dalam mode edit
        }
    }

    // Event Listener: Submit Form
    form.addEventListener('submit', function (e) { // Tambahkan event listener untuk menangani submit form, ketika form disubmit maka fungsi ini akan dijalankan
        e.preventDefault(); // Mencegah perilaku default form yang akan me-refresh halaman, sehingga kita bisa menangani submit dengan JavaScript

        const nama = document.getElementById('nama').value.trim();
        const nim = document.getElementById('nim').value.trim();
        const prodi = document.getElementById('prodi').value;
        const layanan = document.getElementById('layanan').value;
        const tanggal = document.getElementById('tanggal').value;
        const keterangan = document.getElementById('keterangan').value.trim();
        const errorEl = document.getElementById('formError');

        errorEl.textContent = '';

        // Validasi Input
        if (!nama || !nim || !prodi || !layanan || !tanggal) {
            errorEl.textContent = '❌ Semua field wajib harus diisi!'; // Validasi wajib: Pastikan semua field yang diperlukan diisi
            return;
        }
        // Validasi NIM: Pastikan NIM terdiri dari 8 digit angka
        if (nim.length !== 8 || isNaN(nim)) {
            errorEl.textContent = '❌ NIM harus terdiri dari 8 digit angka!';
            return;
        }

        const data = getData(); // Ambil data yang sudah ada dari localStorage

        // ── CRUD LOGIKA: TAMBAH (CREATE) ──
        if (!editMode) { // Jika tidak dalam mode edit, berarti kita akan menambahkan data baru
            const item = {
                id: Date.now(), // Gunakan timestamp sebagai id unik untuk setiap item
                nama: nama,
                nim: nim,
                prodi: prodi,
                layanan: layanan,
                tanggal: tanggal,
                keterangan: keterangan
            };
            data.push(item); // Tambahkan item baru ke dalam array data yang sudah ada
        }
        // ── CRUD LOGIKA: UBAH (UPDATE) ──
        else { // Jika dalam mode edit, berarti kita akan mengubah data yang sudah ada
            for (let i = 0; i < data.length; i++) { // Loop melalui array data untuk mencari item yang akan diedit berdasarkan id
                if (data[i].id == editId) {
                    data[i].nama = nama;
                    data[i].nim = nim;
                    data[i].prodi = prodi;
                    data[i].layanan = layanan;
                    data[i].tanggal = tanggal;
                    data[i].keterangan = keterangan;
                    break; // Setelah item ditemukan dan diupdate, keluar dari loop
                }
            }
        }
        console.log(data); // Debug: Tampilkan data yang akan disimpan ke localStorage

        saveData(data); // Simpan data terbaru ke localStorage setelah proses tambah atau ubah selesai
        form.reset(); // Reset form setelah submit untuk mengosongkan semua field
        errorEl.textContent = '';
        alert(editMode ? '✅ Perubahan berhasil disimpan!' : '✅ Pendaftaran berhasil disimpan!');
        window.location.href = 'riwayat.html'; // Setelah submit berhasil, arahkan pengguna ke halaman riwayat
    });
}

// ════════════════════════════════
// TABEL RIWAYAT & LOGIKA HAPUS
// ════════════════════════════════
function initRiwayat() { // Fungsi ini digunakan untuk menginisialisasi halaman riwayat.html, termasuk menampilkan data dalam bentuk tabel dan menangani logika hapus data
    const tbody = document.getElementById('tableBody');
    const emptyState = document.getElementById('emptyState');
    const dataCount = document.getElementById('dataCount');
    const btnHapusSemua = document.getElementById('btnHapusSemua');

    if (!tbody) return; // Jika elemen tbody tidak ditemukan, keluar dari fungsi

    renderTable(); // Panggil fungsi renderTable untuk menampilkan data yang sudah ada saat halaman pertama kali dimuat

    if (btnHapusSemua) { // Jika tombol hapus semua ditemukan, tambahkan event listener untuk menangani kliknya
        btnHapusSemua.addEventListener('click', function () {
            if (confirm('Apakah Anda yakin ingin menghapus semua data?')) { // Tampilkan konfirmasi kepada pengguna sebelum menghapus semua data
                saveData([]); // Simpan array kosong ke localStorage untuk menghapus semua data
                renderTable();
            }
        });
    }

    function renderTable() { // Fungsi ini digunakan untuk merender tabel riwayat dengan data yang diambil dari localStorage
        const data = getData();

        // Update jumlah data di atas tabel
        if (dataCount) {
            dataCount.textContent = data.length + ' pendaftaran';
        }

        if (data.length === 0) { // Jika tidak ada data, tampilkan empty state dan sembunyikan tombol hapus semua
            tbody.innerHTML = '';
            if (emptyState) emptyState.style.display = 'block';
            if (btnHapusSemua) btnHapusSemua.style.display = 'none';
            return;
        }

        if (emptyState) emptyState.style.display = 'none'; // Jika ada data, sembunyikan empty state
        if (btnHapusSemua) btnHapusSemua.style.display = 'inline-block'; // Tampilkan tombol hapus semua jika ada data

        tbody.innerHTML = ''; // Bersihkan isi tbody sebelum merender ulang data
        for (let i = 0; i < data.length; i++) { // Loop melalui array data untuk membuat baris tabel untuk setiap item
            const item = data[i]; // Ambil item saat ini dari array data berdasarkan indeks i
            const tr = document.createElement('tr'); // Buat elemen tr baru untuk setiap item

            tr.innerHTML = // Isi baris tabel dengan data dari item, termasuk tombol edit dan hapus
                '<td>' + (i + 1) + '</td>' +
                '<td>' + item.nama + '</td>' +
                '<td>' + item.nim + '</td>' +
                '<td>' + item.layanan + '</td>' +
                '<td>' + formatTanggal(item.tanggal) + '</td>' +
                '<td>' + (item.keterangan || '-') + '</td>' +
                '<td>' +
                '<button class="btn-edit" data-id="' + item.id + '">✏️ Edit</button> ' +
                '<button class="btn-hapus" data-id="' + item.id + '">🗑 Hapus</button>' +
                '</td>';

            tbody.appendChild(tr); // Tambahkan baris yang sudah dibuat ke dalam tbody
        }

        // Event Listener Tombol Edit Per Baris
        const btnEdit = document.querySelectorAll('.btn-edit'); // Ambil semua tombol edit yang sudah dibuat di dalam tabel
        btnEdit.forEach(function (btn) { // Loop melalui NodeList tombol edit untuk menambahkan event listener pada setiap tombol
            btn.addEventListener('click', function () { // Ketika tombol edit diklik, arahkan pengguna ke halaman daftar.html dengan parameter edit yang berisi id item
                const id = this.getAttribute('data-id');
                window.location.href = 'daftar.html?edit=' + id;
            });
        });

        // Event Listener Tombol Hapus Per Baris (DELETE)
        const btnHapus = document.querySelectorAll('.btn-hapus'); // Ambil semua tombol hapus yang sudah dibuat di dalam tabel
        btnHapus.forEach(function (btn) { // Loop melalui NodeList tombol hapus untuk menambahkan event listener pada setiap tombol
            btn.addEventListener('click', function () {
                const id = Number(this.getAttribute('data-id'));
                if (confirm('Hapus pendaftaran ini?')) {
                    let currentData = getData();
                    currentData = currentData.filter(function (item) { // Gunakan filter untuk membuat array baru tanpa item yang dihapus
                        return item.id !== id; // Item yang id-nya tidak sama dengan id yang dihapus akan tetap ada
                    });
                    saveData(currentData); // Simpan data terbaru yang sudah dihapus itemnya ke localStorage
                    renderTable();
                }
            });
        });
    }
}

// ════════════════════════════════
// INIT (Inisialisasi)
// ════════════════════════════════
document.addEventListener('DOMContentLoaded', function () { // Tambahkan event listener DOMContentLoaded untuk memastikan semua elemen HTML sudah dimuat sebelum JavaScript dijalankan
    initForm(); // Panggil fungsi initForm untuk menginisialisasi form di halaman daftar.html
    initRiwayat(); // Panggil fungsi initRiwayat untuk menginisialisasi tabel riwayat di halaman riwayat.html
});

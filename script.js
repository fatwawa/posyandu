// Ganti URL ini dengan URL API Web App Google Apps Script Anda
const API_URL = 'https://script.google.com/macros/s/AKfycbwLp9Sdd0VmZXqfhqxqssjRcU2zz77XWsldYRsketlCnlTIUNkjjAeebMl80FwvCntUog/exec';

let chartBerat, chartTinggi;
const textColor = '#333333';

// Data BB dan TB ideal (median) WHO untuk anak laki-laki dan perempuan
const whoData = {
    'L': {
        berat: {
            0: 3.3, 3: 6.4, 6: 7.9, 12: 9.6, 24: 12.2, 36: 14.1, 48: 16.0, 60: 17.8
        },
        tinggi: {
            0: 49.9, 3: 61.1, 6: 67.8, 12: 76.0, 24: 87.1, 36: 95.3, 48: 102.5, 60: 109.1
        }
    },
    'P': {
        berat: {
            0: 3.2, 3: 5.8, 6: 7.3, 12: 8.9, 24: 11.5, 36: 13.5, 48: 15.3, 60: 17.0
        },
        tinggi: {
            0: 49.1, 3: 59.8, 6: 65.9, 12: 74.5, 24: 86.4, 36: 94.1, 48: 101.0, 60: 107.4
        }
    }
};
const lokasiKalbar = {
    "Kabupaten Pontianak": {
        "Kecamatan Sungai Raya": ["Posyandu Mekar", "Posyandu Sehat"],
        "Kecamatan Sungai Pinyuh": ["Posyandu Bahagia", "Posyandu Harapan"],
    },
    "Kota Pontianak": {
        "Kecamatan Pontianak Kota": ["Posyandu Anggrek", "Posyandu Mawar"],
        "Kecamatan Pontianak Selatan": ["Posyandu Melati", "Posyandu Kamboja"],
    }
};

// Fungsi untuk menginisialisasi menu Kabupaten saat halaman dimuat
document.addEventListener('DOMContentLoaded', () => {
    const kabupatenSelect = document.getElementById('kabupaten-select');
    for (const kabupaten in lokasiKalbar) {
        const option = document.createElement('option');
        option.value = kabupaten;
        option.textContent = kabupaten;
        kabupatenSelect.appendChild(option);
    }
});

// Fungsi untuk mengisi menu Kecamatan berdasarkan Kabupaten yang dipilih
function populateKecamatan() {
    const kabupatenSelect = document.getElementById('kabupaten-select');
    const kecamatanSelect = document.getElementById('kecamatan-select');
    const posyanduSelect = document.getElementById('posyandu-select');

    kecamatanSelect.innerHTML = '<option value="">Pilih Kecamatan</option>';
    posyanduSelect.innerHTML = '<option value="">Pilih Posyandu</option>';

    const selectedKabupaten = kabupatenSelect.value;
    if (selectedKabupaten && lokasiKalbar[selectedKabupaten]) {
        for (const kecamatan in lokasiKalbar[selectedKabupaten]) {
            const option = document.createElement('option');
            option.value = kecamatan;
            option.textContent = kecamatan;
            kecamatanSelect.appendChild(option);
        }
    }
}

// Fungsi untuk mengisi menu Posyandu berdasarkan Kecamatan yang dipilih
function populatePosyandu() {
    const kabupatenSelect = document.getElementById('kabupaten-select');
    const kecamatanSelect = document.getElementById('kecamatan-select');
    const posyanduSelect = document.getElementById('posyandu-select');

    posyanduSelect.innerHTML = '<option value="">Pilih Posyandu</option>';

    const selectedKabupaten = kabupatenSelect.value;
    const selectedKecamatan = kecamatanSelect.value;
    if (selectedKabupaten && selectedKecamatan && lokasiKalbar[selectedKabupaten][selectedKecamatan]) {
        lokasiKalbar[selectedKabupaten][selectedKecamatan].forEach(posyandu => {
            const option = document.createElement('option');
            option.value = posyandu;
            option.textContent = posyandu;
            posyanduSelect.appendChild(option);
        });
    }
}

async function searchData() {
    const childName = document.getElementById('search-input').value.trim();
    // Anda bisa mendapatkan nilai pilihan di sini
    const kabupaten = document.getElementById('kabupaten-select').value;
    const kecamatan = document.getElementById('kecamatan-select').value;
    const posyandu = document.getElementById('posyandu-select').value;

    // ... (kode searchData, displayResults, dan createGrowthChart tetap sama)
}

// Fungsi untuk mendapatkan data ideal sesuai jenis kelamin dan umur
function getIdealData(umurBulan, jenisKelamin) {
    const dataByGender = whoData[jenisKelamin];
    if (!dataByGender) return { idealBerat: null, idealTinggi: null };

    const usia = Number(umurBulan);
    const usiaTerdekat = Object.keys(dataByGender.berat)
                               .map(Number)
                               .sort((a, b) => a - b)
                               .reduce((prev, curr) => (Math.abs(curr - usia) < Math.abs(prev - usia) ? curr : prev));

    return {
        idealBerat: dataByGender.berat[usiaTerdekat],
        idealTinggi: dataByGender.tinggi[usiaTerdekat]
    };
};

// Fungsi untuk mendapatkan data ideal sesuai jenis kelamin dan umur
function getIdealData(umurBulan, jenisKelamin) {
    const dataByGender = whoData[jenisKelamin];
    if (!dataByGender) return { idealBerat: null, idealTinggi: null };

    const usia = Number(umurBulan);
    const usiaTerdekat = Object.keys(dataByGender.berat)
                               .map(Number)
                               .sort((a, b) => a - b)
                               .reduce((prev, curr) => (Math.abs(curr - usia) < Math.abs(prev - usia) ? curr : prev));

    return {
        idealBerat: dataByGender.berat[usiaTerdekat],
        idealTinggi: dataByGender.tinggi[usiaTerdekat]
    };
}

async function searchData() {
    const childName = document.getElementById('search-input').value.trim();
    const resultsDiv = document.getElementById('results');
    const loadingDiv = document.getElementById('loading');

    loadingDiv.classList.remove('hidden');
    resultsDiv.innerHTML = '';

    if (childName === '') {
        loadingDiv.classList.add('hidden');
        resultsDiv.innerHTML = '<p style="text-align: center;">Silakan masukkan nama anak.</p>';
        return;
    }

    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error('Gagal mengambil data dari server.');
        }
        const data = await response.json();
        
        const filteredData = data.filter(item => 
            item.Nama.trim().toLowerCase() === childName.toLowerCase()
        );

        loadingDiv.classList.add('hidden');

        if (filteredData.length > 0) {
            displayResults(filteredData);
        } else {
            resultsDiv.innerHTML = `<p style="text-align: center;">Data untuk anak dengan nama "${childName}" tidak ditemukan.</p>`;
        }
    } catch (error) {
        loadingDiv.classList.add('hidden');
        resultsDiv.innerHTML = `<p style="color: red; text-align: center;">Terjadi kesalahan: ${error.message}</p>`;
        console.error(error);
    }
}

function displayResults(data) {
    const resultsDiv = document.getElementById('results');
    resultsDiv.innerHTML = '';

    const childInfo = data[0];
    
    // Logika untuk mengubah 'L' dan 'P' menjadi 'Laki-laki' dan 'Perempuan'
    let jenisKelaminLengkap = '';
    if (childInfo['Jenis Kelamin'] === 'L') {
        jenisKelaminLengkap = 'Laki-Laki';
    } else if (childInfo['Jenis Kelamin'] === 'P') {
        jenisKelaminLengkap = 'Perempuan';
    }

    const formattedTanggalLahir = new Date(childInfo['Tanggal Lahir']).toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    resultsDiv.innerHTML = `
        <div class="child-info">
            <h2>Informasi Anak: ${childInfo.Nama}</h2>
            <p><strong>Tanggal Lahir:</strong> ${formattedTanggalLahir}</p>
            <p><strong>Jenis Kelamin:</strong> ${jenisKelaminLengkap}</p>
        </div>
    `;

    let tableHtml = `
        <h3>Riwayat Pengecekan</h3>
        <div class="table-responsive">
            <table>
                <thead>
                    <tr>
                        <th>Waktu</th>
                        <th>Umur (Bulan)</th>
                        <th>Berat (kg)</th>
                        <th>Tinggi (cm)</th>
                        <th>Z-Score BB/U</th>
                        <th>Status BB/U</th>
                        <th>Z-Score TB/U</th>
                        <th>Status TB/U</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    data.sort((a, b) => new Date(a.Waktu) - new Date(b.Waktu));

    data.forEach(item => {
        const formattedWaktuPengecekan = new Date(item.Waktu).toLocaleString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        tableHtml += `
            <tr>
                <td>${formattedWaktuPengecekan}</td>
                <td>${item['Umur(Bulan)']}</td>
                <td>${Number(item.Berat).toFixed(1)}</td>
                <td>${Number(item.Tinggi).toFixed(1)}</td>
                <td>${item['Z-Score BB/U']}</td>
                <td>${item['Status BB/U']}</td>
                <td>${item['Z-Score TB/U']}</td>
                <td>${item['Status TB/U']}</td>
            </tr>
        `;
    });
    tableHtml += `
            </tbody>
        </table>
        </div>
    `;
    resultsDiv.innerHTML += tableHtml;
    
    createGrowthChart(data);
}

function createGrowthChart(data) {
    const labels = data.map(item => `${item['Umur(Bulan)']} bln`);
    const beratData = data.map(item => item.Berat);
    const tinggiData = data.map(item => item.Tinggi);
    const jenisKelamin = data[0]['Jenis Kelamin'];

    const idealBeratData = data.map(item => getIdealData(item['Umur(Bulan)'], jenisKelamin).idealBerat);
    const idealTinggiData = data.map(item => getIdealData(item['Umur(Bulan)'], jenisKelamin).idealTinggi);

    const chartContainerHtml = `
        <div class="chart-container">
            <h3>Grafik Pertumbuhan Berat Badan</h3>
            <canvas id="beratChart"></canvas>
        </div>
        <div class="chart-container">
            <h3>Grafik Pertumbuhan Tinggi Badan</h3>
            <canvas id="tinggiChart"></canvas>
        </div>
    `;
    document.getElementById('results').innerHTML += chartContainerHtml;

    if (chartBerat) chartBerat.destroy();
    if (chartTinggi) chartTinggi.destroy();

    const ctxBerat = document.getElementById('beratChart').getContext('2d');
    chartBerat = new Chart(ctxBerat, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Berat Anak (kg)',
                    data: beratData,
                    borderColor: '#007bff',
                    backgroundColor: 'rgba(0, 123, 255, 0.1)',
                    borderWidth: 3,
                    fill: false,
                    tension: 0.4
                },
                {
                    label: 'Berat Ideal (WHO)',
                    data: idealBeratData,
                    borderColor: '#28a745',
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    pointRadius: 0,
                    fill: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Berat (kg)',
                        color: textColor
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Umur',
                        color: textColor
                    }
                }
            },
            plugins: {
                legend: {
                    labels: {
                        color: textColor
                    }
                }
            }
        }
    });

    const ctxTinggi = document.getElementById('tinggiChart').getContext('2d');
    chartTinggi = new Chart(ctxTinggi, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Tinggi Anak (cm)',
                    data: tinggiData,
                    borderColor: '#007bff',
                    backgroundColor: 'rgba(0, 123, 255, 0.1)',
                    borderWidth: 3,
                    fill: false,
                    tension: 0.4
                },
                {
                    label: 'Tinggi Ideal (WHO)',
                    data: idealTinggiData,
                    borderColor: '#28a745',
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    pointRadius: 0,
                    fill: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Tinggi (cm)',
                        color: textColor
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Umur',
                        color: textColor
                    }
                }
            },
            plugins: {
                legend: {
                    labels: {
                        color: textColor
                    }
                }
            }
        }
    });
}
const API_URL = 'http://localhost:8080/api/products';
const tableBody = document.getElementById('productTableBody');
const productForm = document.getElementById('productForm');
const formTitle = document.getElementById('formTitle');
const submitButton = document.getElementById('submitButton');
const cancelButton = document.getElementById('cancelButton');
const idInput = document.getElementById('productId');
const nameInput = document.getElementById('productName');
const priceInput = document.getElementById('productPrice');

// null = mode tambah; berisi ID produk = mode edit
let editingId = null;

// fetch yang otomatis mengirim Bearer token
async function authFetch(url, options = {}) {
    const headers = new Headers(options.headers || {});
    const token = localStorage.getItem('jwtToken');
    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(url, { ...options, headers });

    if (response.status === 401) {
        localStorage.removeItem('jwtToken');
        window.location.replace('login.html');
        throw new Error('Sesi login tidak valid atau sudah berakhir.');
    }
    return response;
}

async function getErrorMessage(response) {
    if (response.status === 409) {
        return 'ID produk sudah dipakai produk lain.';
    }
    try {
        const data = await response.json();
        if (response.status === 400 && data.status === undefined) {
            return Object.values(data).join(', ');
        }
        if (data.error) {
            return data.error;
        }
    } catch (error) {
        // body bukan JSON, pakai pesan bawaan di bawah
    }
    return `HTTP ${response.status}`;
}

function resetForm() {
    editingId = null;
    productForm.reset();
    formTitle.textContent = 'Tambah Produk';
    submitButton.textContent = 'Simpan Produk';
    cancelButton.classList.add('d-none');
}

function startEdit(product) {
    editingId = product.id;
    idInput.value = product.id;
    nameInput.value = product.name;
    priceInput.value = product.price;
    formTitle.textContent = 'Edit Produk';
    submitButton.textContent = 'Simpan Perubahan';
    cancelButton.classList.remove('d-none');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    idInput.focus();
}

async function deleteProduct(product) {
    if (!confirm(`Hapus produk ${product.name} (${product.id})?`)) {
        return;
    }

    try {
        const response = await authFetch(`${API_URL}/${encodeURIComponent(product.id)}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        if (editingId === product.id) {
            resetForm();
        }
        alert(`Produk ${product.name} berhasil dihapus.`);
        await loadProducts();
    } catch (error) {
        alert(`Gagal menghapus produk: ${error.message}`);
    }
}

async function loadProducts() {
    try {
        const response = await authFetch(API_URL);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const products = await response.json();
        tableBody.replaceChildren();

        if (products.length === 0) {
            const row = tableBody.insertRow();
            const cell = row.insertCell();
            cell.colSpan = 4;
            cell.className = 'text-center text-muted';
            cell.textContent = 'Belum ada produk.';
            return;
        }

        products.forEach(product => {
            const row = tableBody.insertRow();
            row.insertCell().textContent = product.id;
            row.insertCell().textContent = product.name;
            row.insertCell().textContent = `Rp ${product.price.toLocaleString('id-ID')}`;

            const actionCell = row.insertCell();

            const editButton = document.createElement('button');
            editButton.type = 'button';
            editButton.className = 'btn btn-sm btn-outline-primary me-2';
            editButton.textContent = 'Edit';
            editButton.addEventListener('click', () => startEdit(product));

            const deleteButton = document.createElement('button');
            deleteButton.type = 'button';
            deleteButton.className = 'btn btn-sm btn-outline-danger';
            deleteButton.textContent = 'Delete';
            deleteButton.addEventListener('click', () => deleteProduct(product));

            actionCell.append(editButton, deleteButton);
        });
    } catch (error) {
        alert(`Gagal memuat produk: ${error.message}`);
    }
}

productForm.addEventListener('submit', async event => {
    event.preventDefault();

    const productData = {
        id: idInput.value.trim(),
        name: nameInput.value.trim(),
        price: Number(priceInput.value)
    };

    const isEdit = editingId !== null;
    const url = isEdit ? `${API_URL}/${encodeURIComponent(editingId)}` : API_URL;

    try {
        const response = await authFetch(url, {
            method: isEdit ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        });

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        const savedProduct = await response.json();
        resetForm();
        alert(isEdit
            ? `Produk ${savedProduct.name} berhasil diperbarui.`
            : `Produk ${savedProduct.name} berhasil disimpan.`);
        await loadProducts();
    } catch (error) {
        alert(`Gagal menyimpan produk: ${error.message}`);
    }
});

cancelButton.addEventListener('click', resetForm);
document.getElementById('refreshButton').addEventListener('click', loadProducts);

document.getElementById('logoutButton').addEventListener('click', () => {
    localStorage.removeItem('jwtToken');
    window.location.replace('login.html');
});

if (localStorage.getItem('jwtToken')) {
    loadProducts();
} else {
    window.location.replace('login.html');
}
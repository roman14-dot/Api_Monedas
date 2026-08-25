document.addEventListener('DOMContentLoaded', () => {
    // State
    let currenciesList = [];

    // Elements - Tabs
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    // Elements - Converter
    const converterForm = document.getElementById('converter-form');
    const selectOrigen = document.getElementById('origen');
    const selectDestino = document.getElementById('destino');
    const inputCantidad = document.getElementById('cantidad');
    const swapBtn = document.getElementById('swap-btn');
    const conversionResult = document.getElementById('conversion-result');
    const resOriginal = document.getElementById('res-original');
    const resFinal = document.getElementById('res-final');
    const resRate = document.getElementById('res-rate');

    // Elements - Management Table & Modal
    const tableBody = document.getElementById('monedas-table-body');
    const btnOpenAddModal = document.getElementById('btn-open-add-modal');
    const modal = document.getElementById('currency-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalClose = document.getElementById('modal-close');
    const modalCancelBtn = document.getElementById('modal-cancel-btn');
    const currencyForm = document.getElementById('currency-form');
    const modalId = document.getElementById('modal-id');
    const modalCodigo = document.getElementById('modal-codigo');
    const modalNombre = document.getElementById('modal-nombre');
    const modalValor = document.getElementById('modal-valor');

    // --- Tab Switching Logic ---
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');

            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            button.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });

    // --- API Calls ---
    async function loadCurrencies() {
        try {
            const response = await fetch('/monedas');
            if (!response.ok) throw new Error('Error al obtener la lista de monedas');

            currenciesList = await response.json();
            populateSelects();
            renderTable();
        } catch (error) {
            showToast(error.message, 'error');
        }
    }

    // --- Populate Selects in Converter ---
    function populateSelects() {
        const currentOrigen = selectOrigen.value;
        const currentDestino = selectDestino.value;

        selectOrigen.innerHTML = '';
        selectDestino.innerHTML = '';

        if (currenciesList.length === 0) {
            selectOrigen.innerHTML = '<option value="">No hay monedas disponibles</option>';
            selectDestino.innerHTML = '<option value="">No hay monedas disponibles</option>';
            return;
        }

        currenciesList.forEach(curr => {
            const code = curr.codigo || curr.moneda || `ID-${curr.id}`;
            const name = curr.nombre ? `${code} - ${curr.nombre}` : code;

            const opt1 = new Option(name, code);
            const opt2 = new Option(name, code);

            selectOrigen.add(opt1);
            selectDestino.add(opt2);
        });

        // Retain selections if valid
        if (currentOrigen && currenciesList.some(c => (c.codigo || c.moneda) === currentOrigen)) {
            selectOrigen.value = currentOrigen;
        } else if (currenciesList.length > 0) {
            selectOrigen.value = currenciesList[0].codigo || currenciesList[0].moneda;
        }

        if (currentDestino && currenciesList.some(c => (c.codigo || c.moneda) === currentDestino)) {
            selectDestino.value = currentDestino;
        } else if (currenciesList.length > 1) {
            selectDestino.value = currenciesList[1].codigo || currenciesList[1].moneda;
        }
    }

    // --- Swap Origin and Destination ---
    swapBtn.addEventListener('click', () => {
        const temp = selectOrigen.value;
        selectOrigen.value = selectDestino.value;
        selectDestino.value = temp;
    });

    // --- Perform Currency Conversion ---
    converterForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const origen = selectOrigen.value;
        const destino = selectDestino.value;
        const cantidad = parseFloat(inputCantidad.value);

        if (!origen || !destino || isNaN(cantidad) || cantidad <= 0) {
            showToast('Por favor ingrese una cantidad válida y seleccione las monedas.', 'error');
            return;
        }

        try {
            const response = await fetch('/convertir', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ origen, destino, cantidad })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.mensaje || 'Error en la conversión');
            }

            // Extract result cleanly
            const resObj = data.resultado;
            let finalValue = 0;

            if (typeof resObj === 'object' && resObj !== null) {
                if (resObj.error) throw new Error(resObj.error);
                finalValue = resObj.resultado;
            } else {
                finalValue = resObj;
            }

            // Display results
            resOriginal.textContent = `${cantidad.toLocaleString()} ${origen}`;
            resFinal.textContent = `${finalValue.toLocaleString()} ${destino}`;

            const rate = (finalValue / cantidad).toFixed(4);
            resRate.textContent = `Tasa de cambio: 1 ${origen} ≈ ${rate} ${destino}`;

            conversionResult.classList.remove('hidden');
            showToast('Conversión realizada con éxito', 'success');

        } catch (err) {
            conversionResult.classList.add('hidden');
            showToast(err.message, 'error');
        }
    });

    // --- Render Currencies Table ---
    function renderTable() {
        tableBody.innerHTML = '';

        if (currenciesList.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center">No hay monedas registradas. Registra una nueva.</td>
                </tr>
            `;
            return;
        }

        currenciesList.forEach(curr => {
            const tr = document.createElement('tr');
            const code = curr.codigo || curr.moneda || 'N/A';
            const name = curr.nombre || 'Sin nombre';
            const valUsd = curr.valor_usd !== undefined ? curr.valor_usd : 'N/A';

            tr.innerHTML = `
                <td>#${curr.id}</td>
                <td><span class="currency-code-badge">${code}</span></td>
                <td>${name}</td>
                <td><strong>$${valUsd}</strong> USD</td>
                <td class="text-right">
                    <div class="actions-cell">
                        <button class="btn btn-sm btn-icon-edit edit-btn" data-id="${curr.id}" title="Editar">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button class="btn btn-sm btn-icon-danger delete-btn" data-id="${curr.id}" title="Eliminar">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                </td>
            `;

            tableBody.appendChild(tr);
        });

        // Add event listeners for edit and delete buttons
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', () => openModalForEdit(parseInt(btn.getAttribute('data-id'))));
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => deleteCurrency(parseInt(btn.getAttribute('data-id'))));
        });
    }

    // --- Modal Management ---
    function openModalForAdd() {
        modalTitle.innerHTML = '<i class="fa-solid fa-plus-circle"></i> Agregar Moneda';
        modalId.value = '';
        currencyForm.reset();
        modal.classList.remove('hidden');
    }

    function openModalForEdit(id) {
        const curr = currenciesList.find(c => c.id === id);
        if (!curr) return;

        modalTitle.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Modificar Moneda';
        modalId.value = curr.id;
        modalCodigo.value = curr.codigo || curr.moneda || '';
        modalNombre.value = curr.nombre || '';
        modalValor.value = curr.valor_usd || '';

        modal.classList.remove('hidden');
    }

    function closeModal() {
        modal.classList.add('hidden');
    }

    btnOpenAddModal.addEventListener('click', openModalForAdd);
    modalClose.addEventListener('click', closeModal);
    modalCancelBtn.addEventListener('click', closeModal);
    document.querySelector('.modal-backdrop').addEventListener('click', closeModal);

    // --- Submit Form Add/Edit Currency ---
    currencyForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const id = modalId.value;
        const codigo = modalCodigo.value.trim().toUpperCase();
        const nombre = modalNombre.value.trim();
        const valor_usd = parseFloat(modalValor.value);

        if (!codigo || !nombre || isNaN(valor_usd) || valor_usd <= 0) {
            showToast('Por favor completa todos los campos correctamente.', 'error');
            return;
        }

        const payload = { codigo, nombre, valor_usd };

        try {
            let response;
            if (id) {
                // Edit (PUT)
                response = await fetch(`/monedas/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
            } else {
                // Add (POST)
                response = await fetch('/monedas', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.mensaje || 'Error al guardar la moneda');
            }

            showToast(data.mensaje || 'Operación realizada correctamente', 'success');
            closeModal();
            loadCurrencies();

        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    // --- Delete Currency ---
    async function deleteCurrency(id) {
        const curr = currenciesList.find(c => c.id === id);
        const name = curr ? (curr.nombre || curr.codigo) : 'esta moneda';

        if (!confirm(`¿Estás seguro de que deseas eliminar ${name}?`)) {
            return;
        }

        try {
            const response = await fetch(`/monedas/${id}`, {
                method: 'DELETE'
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.mensaje || 'Error al eliminar la moneda');
            }

            showToast(data.mensaje || 'Moneda eliminada', 'success');
            loadCurrencies();

        } catch (err) {
            showToast(err.message, 'error');
        }
    }

    // --- Toast Notifications ---
    function showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        let icon = 'fa-circle-info';
        if (type === 'success') icon = 'fa-circle-check';
        if (type === 'error') icon = 'fa-circle-exclamation';

        toast.innerHTML = `
            <i class="fa-solid ${icon}"></i>
            <span>${message}</span>
        `;

        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'toastOut 0.3s ease-in forwards';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }

    // Initialize
    loadCurrencies();
});

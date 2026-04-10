document.addEventListener('DOMContentLoaded', () => {
    const imageInput = document.getElementById('imageInput');
    const previewImage = document.getElementById('previewImage');
    const analyzeButton = document.getElementById('analyzeButton');
    const saveButton = document.getElementById('saveButton');
    const clearButton = document.getElementById('clearButton');
    const statusMessage = document.getElementById('statusMessage');
    const numbersList = document.getElementById('numbersList');

    const STORAGE_KEY = 'whatsapp_numbers';
    let extractedNumbers = loadSavedNumbers();

    renderNumbers(extractedNumbers, numbersList);

    imageInput.addEventListener('change', () => {
        const file = imageInput.files[0];

        if (!file) {
            previewImage.hidden = true;
            return;
        }

        const imageUrl = URL.createObjectURL(file);
        previewImage.src = imageUrl;
        previewImage.hidden = false;
        setStatus('Imagem carregada. Clique em "Analisar imagem".');
    });

    analyzeButton.addEventListener('click', async () => {
        const file = imageInput.files[0];
        if (!file) {
            setStatus('Selecione uma imagem antes de analisar.');
            return;
        }

        setStatus('Analisando imagem... isso pode levar alguns segundos.');
        analyzeButton.disabled = true;

        try {
            const { data } = await Tesseract.recognize(file, 'eng+por');
            const numbers = extractPhoneNumbers(data.text);

            if (!numbers.length) {
                setStatus('Nenhum número encontrado na imagem.');
                return;
            }

            extractedNumbers = mergeUniqueNumbers(extractedNumbers, numbers);
            renderNumbers(extractedNumbers, numbersList);
            setStatus(`${numbers.length} número(s) identificado(s). Total salvo na lista: ${extractedNumbers.length}.`);
        } catch (error) {
            console.error(error);
            setStatus('Erro ao analisar imagem. Tente uma imagem mais nítida.');
        } finally {
            analyzeButton.disabled = false;
        }
    });

    saveButton.addEventListener('click', () => {
        if (!extractedNumbers.length) {
            setStatus('Não há números para salvar.');
            return;
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(extractedNumbers));
        setStatus('Números salvos com sucesso no navegador.');
    });

    clearButton.addEventListener('click', () => {
        extractedNumbers = [];
        localStorage.removeItem(STORAGE_KEY);
        renderNumbers(extractedNumbers, numbersList);
        setStatus('Lista limpa com sucesso.');
    });

    function loadSavedNumbers() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                return [];
            }

            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) {
                return [];
            }

            return parsed.filter((item) => typeof item === 'string');
        } catch (error) {
            console.error('Erro ao carregar números salvos:', error);
            return [];
        }
    }
});

function extractPhoneNumbers(text) {
    const cleanedText = text.replace(/[^\d+\n\s\-().]/g, ' ');
    const matches = cleanedText.match(/(?:\+?\d[\d\s().-]{7,}\d)/g) || [];

    return matches
        .map(normalizePhoneNumber)
        .filter((number) => number.length >= 10)
        .filter((number, index, list) => list.indexOf(number) === index);
}

function normalizePhoneNumber(raw) {
    const onlyDigits = raw.replace(/\D/g, '');

    if (onlyDigits.startsWith('55') && onlyDigits.length >= 12) {
        return onlyDigits;
    }

    if (onlyDigits.length >= 10) {
        return `55${onlyDigits}`;
    }

    return onlyDigits;
}

function mergeUniqueNumbers(current, incoming) {
    return [...new Set([...current, ...incoming])];
}

function renderNumbers(numbers, listElement) {
    listElement.innerHTML = '';

    if (!numbers.length) {
        const emptyItem = document.createElement('li');
        emptyItem.textContent = 'Nenhum número na lista ainda.';
        listElement.appendChild(emptyItem);
        return;
    }

    numbers.forEach((number) => {
        const item = document.createElement('li');
        item.className = 'number-item';

        const text = document.createElement('span');
        text.className = 'number-text';
        text.textContent = number;

        const link = document.createElement('a');
        link.className = 'whatsapp-link';
        link.href = `https://wa.me/${number}`;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'Abrir WhatsApp';

        item.appendChild(text);
        item.appendChild(link);
        listElement.appendChild(item);
    });
}

function setStatus(message) {
    const statusElement = document.getElementById('statusMessage');
    statusElement.textContent = message;
}

document.addEventListener('DOMContentLoaded', () => {
    const video = document.getElementById('video');
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    const startButton = document.getElementById('startButton');
    const stopButton = document.getElementById('stopButton');
    const speakButton = document.getElementById('speakButton');
    const confidenceSlider = document.getElementById('confidenceSlider');
    const confidenceValue = document.getElementById('confidenceValue');
    const statusMessage = document.getElementById('statusMessage');
    const objectsList = document.getElementById('objectsList');

    let model = null;
    let stream = null;
    let isDetecting = false;
    let isSpeakingEnabled = true;
    let lastSpokenObjects = new Set();
    let detectionInterval = null;
    let synth = window.speechSynthesis;
    let voices = [];

    // Carregar o modelo COCO-SSD
    loadModel();

    // Carregar vozes do sistema
    function loadVoices() {
        voices = synth.getVoices();
    }

    if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = loadVoices;
    }

    // Atualizar valor do slider
    confidenceSlider.addEventListener('input', () => {
        confidenceValue.textContent = confidenceSlider.value;
    });

    // Botão de narração
    speakButton.addEventListener('click', () => {
        isSpeakingEnabled = !isSpeakingEnabled;
        speakButton.textContent = isSpeakingEnabled ? '🔊 Narração: ON' : '🔇 Narração: OFF';
        speakButton.classList.toggle('toggle');
    });

    // Iniciar câmera
    startButton.addEventListener('click', async () => {
        if (!model) {
            setStatus('Carregando modelo de IA... aguarde.');
            return;
        }

        try {
            stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' }
            });
            
            video.srcObject = stream;
            video.play();
            
            canvas.width = video.videoWidth || 640;
            canvas.height = video.videoHeight || 480;
            
            setStatus('Câmera iniciada. Detectando objetos...');
            startButton.disabled = true;
            stopButton.disabled = false;
            
            isDetecting = true;
            detectObjects();
        } catch (error) {
            console.error('Erro ao acessar câmera:', error);
            setStatus('Erro ao acessar câmera. Verifique as permissões.');
        }
    });

    // Parar câmera
    stopButton.addEventListener('click', () => {
        stopCamera();
    });

    function stopCamera() {
        isDetecting = false;
        
        if (detectionInterval) {
            clearTimeout(detectionInterval);
            detectionInterval = null;
        }
        
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            stream = null;
        }
        
        video.srcObject = null;
        startButton.disabled = false;
        stopButton.disabled = true;
        setStatus('Câmera parada.');
        
        if (synth.speaking) {
            synth.cancel();
        }
    }

    async function loadModel() {
        setStatus('Carregando modelo de detecção de objetos...');
        try {
            model = await cocoSsd.load();
            setStatus('Modelo carregado! Clique em "Iniciar Câmera" para começar.');
            startButton.disabled = false;
        } catch (error) {
            console.error('Erro ao carregar modelo:', error);
            setStatus('Erro ao carregar modelo. Recarregue a página.');
        }
    }

    function detectObjects() {
        if (!isDetecting || !model) return;

        model.detect(video).then(predictions => {
            renderPredictions(predictions);
            
            const minConfidence = parseInt(confidenceSlider.value);
            const filteredPredictions = predictions.filter(p => p.score * 100 >= minConfidence);
            
            speakObjects(filteredPredictions);
        }).catch(error => {
            console.error('Erro na detecção:', error);
        });

        detectionInterval = setTimeout(() => detectObjects(), 2000);
    }

    function renderPredictions(predictions) {
        const minConfidence = parseInt(confidenceSlider.value);
        const filteredPredictions = predictions.filter(p => p.score * 100 >= minConfidence);
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        filteredPredictions.forEach(prediction => {
            const [x, y, width, height] = prediction.bbox;
            
            ctx.strokeStyle = '#00FFFF';
            ctx.lineWidth = 3;
            ctx.strokeRect(x, y, width, height);
            
            ctx.fillStyle = '#00FFFF';
            const text = `${prediction.class} ${(prediction.score * 100).toFixed(0)}%`;
            ctx.font = '16px Arial';
            const textWidth = ctx.measureText(text).width;
            ctx.fillRect(x, y - 20, textWidth + 10, 20);
            
            ctx.fillStyle = '#000000';
            ctx.fillText(text, x + 5, y - 5);
        });

        updateObjectsList(filteredPredictions);
    }

    function updateObjectsList(predictions) {
        const uniqueObjects = {};
        
        predictions.forEach(pred => {
            if (!uniqueObjects[pred.class]) {
                uniqueObjects[pred.class] = pred.score;
            } else {
                if (pred.score > uniqueObjects[pred.class]) {
                    uniqueObjects[pred.class] = pred.score;
                }
            }
        });

        objectsList.innerHTML = '';
        
        if (Object.keys(uniqueObjects).length === 0) {
            const emptyItem = document.createElement('li');
            emptyItem.textContent = 'Nenhum objeto detectado no momento.';
            objectsList.appendChild(emptyItem);
            return;
        }

        Object.entries(uniqueObjects).forEach(([className, score]) => {
            const item = document.createElement('li');
            item.className = 'object-item';
            
            const nameSpan = document.createElement('span');
            nameSpan.className = 'object-name';
            nameSpan.textContent = className.charAt(0).toUpperCase() + className.slice(1);
            
            const scoreSpan = document.createElement('span');
            scoreSpan.className = 'object-score';
            scoreSpan.textContent = `${(score * 100).toFixed(0)}%`;
            
            item.appendChild(nameSpan);
            item.appendChild(scoreSpan);
            objectsList.appendChild(item);
        });
    }

    function speakObjects(predictions) {
        if (!isSpeakingEnabled || predictions.length === 0) return;

        const currentObjects = new Set(predictions.map(p => p.class));
        const newObjects = [...currentObjects].filter(obj => !lastSpokenObjects.has(obj));
        
        if (newObjects.length > 0) {
            const objectsToSpeak = newObjects.map(obj => translateToPortuguese(obj));
            const textToSpeak = objectsToSpeak.join(', ');
            speak(textToSpeak);
        }
        
        lastSpokenObjects = currentObjects;
    }

    function speak(text) {
        if (synth.speaking) {
            synth.cancel();
        }

        const utterance = new SpeechSynthesisUtterance(text);
        
        const ptVoice = voices.find(voice => voice.lang.includes('pt-BR') || voice.lang.includes('pt'));
        if (ptVoice) {
            utterance.voice = ptVoice;
        }
        
        utterance.lang = 'pt-BR';
        utterance.rate = 0.9;
        utterance.pitch = 1;
        
        synth.speak(utterance);
    }

    function translateToPortuguese(objectName) {
        const translations = {
            'person': 'pessoa',
            'bicycle': 'bicicleta',
            'car': 'carro',
            'motorcycle': 'motocicleta',
            'airplane': 'avião',
            'bus': 'ônibus',
            'train': 'trem',
            'truck': 'caminhão',
            'boat': 'barco',
            'traffic light': 'semáforo',
            'fire hydrant': 'hidrante',
            'stop sign': 'placa de pare',
            'parking meter': 'parquímetro',
            'bench': 'banco',
            'bird': 'pássaro',
            'cat': 'gato',
            'dog': 'cachorro',
            'horse': 'cavalo',
            'sheep': 'ovelha',
            'cow': 'vaca',
            'elephant': 'elefante',
            'bear': 'urso',
            'zebra': 'zebra',
            'giraffe': 'girafa',
            'backpack': 'mochila',
            'umbrella': 'guarda-chuva',
            'handbag': 'bolsa',
            'tie': 'gravata',
            'suitcase': 'mala',
            'frisbee': 'frisbee',
            'skis': 'esquis',
            'snowboard': 'snowboard',
            'sports ball': 'bola',
            'kite': 'pipa',
            'baseball bat': 'taco de beisebol',
            'baseball glove': 'luva de beisebol',
            'skateboard': 'skate',
            'surfboard': 'prancha de surf',
            'tennis racket': 'raquete de tênis',
            'bottle': 'garrafa',
            'wine glass': 'taça de vinho',
            'cup': 'copo',
            'fork': 'garfo',
            'knife': 'faca',
            'spoon': 'colher',
            'bowl': 'tigela',
            'banana': 'banana',
            'apple': 'maçã',
            'sandwich': 'sanduíche',
            'orange': 'laranja',
            'broccoli': 'brócolis',
            'carrot': 'cenoura',
            'hot dog': 'cachorro-quente',
            'pizza': 'pizza',
            'donut': 'donut',
            'cake': 'bolo',
            'chair': 'cadeira',
            'couch': 'sofá',
            'potted plant': 'planta',
            'bed': 'cama',
            'dining table': 'mesa de jantar',
            'toilet': 'vaso sanitário',
            'tv': 'televisão',
            'laptop': 'laptop',
            'mouse': 'mouse',
            'remote': 'controle remoto',
            'keyboard': 'teclado',
            'cell phone': 'celular',
            'microwave': 'micro-ondas',
            'oven': 'forno',
            'toaster': 'torradeira',
            'sink': 'pia',
            'refrigerator': 'geladeira',
            'book': 'livro',
            'clock': 'relógio',
            'vase': 'vaso',
            'scissors': 'tesoura',
            'teddy bear': 'ursinho de pelúcia',
            'hair drier': 'secador de cabelo',
            'toothbrush': 'escova de dentes'
        };

        return translations[objectName] || objectName;
    }

    stopButton.disabled = true;
    startButton.disabled = true;
});

function setStatus(message) {
    const statusElement = document.getElementById('statusMessage');
    if (statusElement) {
        statusElement.textContent = message;
    }
}

# 🎥 Detector de Objetos por Câmera

Um sistema web que utiliza a câmera do celular para detectar objetos em tempo real e falar seus nomes em voz alta usando síntese de fala.

## 🚀 Funcionalidades

- **Detecção de objetos em tempo real**: Usa o modelo COCO-SSD do TensorFlow.js para identificar 80 tipos diferentes de objetos
- **Narração em português**: Fala o nome dos objetos detectados em voz alta
- **Controle de confiança**: Ajuste a sensibilidade da detecção
- **Interface responsiva**: Funciona em celulares e computadores
- **Bounding boxes**: Mostra retângulos coloridos ao redor dos objetos detectados
- **Lista de objetos**: Exibe todos os objetos currently detectados com suas porcentagens de confiança

## 📋 Pré-requisitos

- Navegador moderno (Chrome, Firefox, Edge, Safari)
- Acesso à câmera do dispositivo
- Conexão com internet (para carregar as bibliotecas TensorFlow.js)

## 🔧 Como usar

1. **Abra o arquivo `index.html`** em um servidor web (necessário para acesso à câmera)
   - Você pode usar extensões como "Live Server" no VS Code
   - Ou subir os arquivos para um serviço de hospedagem

2. **Permita o acesso à câmera** quando solicitado pelo navegador

3. **Clique em "📷 Iniciar Câmera"** para começar a detecção

4. **Aponte a câmera** para os objetos que deseja identificar

5. **Ouça a narração** dos objetos detectados em português

6. **Ajuste a confiança** usando o slider se necessário (valores mais altos = menos falsos positivos)

7. **Ative/desative a narração** clicando no botão "🔊 Narração"

## 🎯 Objetos detectáveis

O sistema pode identificar 80 categorias de objetos, incluindo:
- Pessoas, animais (gato, cachorro, pássaro, etc.)
- Veículos (carro, bicicleta, ônibus, etc.)
- Objetos do dia a dia (cadeira, mesa, celular, laptop, etc.)
- Alimentos (banana, maçã, pizza, etc.)
- E muitos outros!

## 🛠️ Tecnologias utilizadas

- **TensorFlow.js**: Framework de machine learning para JavaScript
- **COCO-SSD**: Modelo pré-treinado para detecção de objetos
- **Web Speech API**: Para síntese de fala (text-to-speech)
- **HTML5 Video & Canvas**: Para captura e processamento de vídeo
- **CSS3**: Estilização responsiva

## 📝 Estrutura dos arquivos

```
/workspace
├── index.html      # Página principal
├── script.js       # Lógica de detecção e narração
├── styles.css      # Estilos visuais
├── server.js       # Servidor WebSocket (opcional)
└── README.md       # Este arquivo
```

## ⚙️ Configurações

- **Confiança mínima**: Padrão de 50%, ajustável de 10% a 90%
- **Intervalo de detecção**: 2 segundos entre cada análise
- **Velocidade da fala**: 0.9 (ligeiramente mais lento para melhor clareza)

## 🔒 Privacidade

- Todo o processamento é feito localmente no navegador
- Nenhum dado de vídeo é enviado para servidores externos
- O modelo de IA é carregado uma vez e roda completamente no cliente

## 🐛 Solução de problemas

1. **A câmera não inicia**: Verifique se você permitiu o acesso à câmera e se está usando HTTPS ou localhost
2. **Nenhum objeto é detectado**: Tente diminuir a confiança mínima ou melhorar a iluminação
3. **A narração não funciona**: Verifique se o volume está ativado e se seu navegador suporta a Web Speech API
4. **O modelo demora para carregar**: É normal na primeira vez, pois o modelo tem cerca de 20MB

## 📱 Compatibilidade

- **Android**: Chrome, Firefox
- **iOS**: Safari (iOS 14+)
- **Desktop**: Chrome, Firefox, Edge, Safari

## 👨‍💻 Desenvolvimento

Para modificar ou estender o projeto:

1. Edite `script.js` para alterar a lógica de detecção ou narração
2. Edite `styles.css` para mudar o visual
3. Adicione mais traduções no objeto `translations` em `script.js`

## 📄 Licença

Este projeto é de código aberto e pode ser usado livremente.

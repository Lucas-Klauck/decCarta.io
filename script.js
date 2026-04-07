document.addEventListener('DOMContentLoaded', function() {
    createVintageEffects();
    addClassicInteractions();
    createFloatingRoses();
    addCandlelightFlicker();
    addQuillAnimation();
    createInkDrops();
    addSealWaxEffect();
    initializeWritingButtons();
    initializeMusicControl();
});

// Sistema de Música Romântica
function initializeMusicControl() {
    const musicToggle = document.getElementById('musicToggle');
    const backgroundMusic = document.getElementById('backgroundMusic');
    
    // Criar música romântica sintetizada
    createRomanticMelody(backgroundMusic);
    
    // Controle de play/pause
    let isPlaying = false;
    
    musicToggle.addEventListener('click', function() {
        if (isPlaying) {
            backgroundMusic.pause();
            this.classList.remove('playing');
            this.textContent = '🎵';
            isPlaying = false;
        } else {
            // Tenta tocar, mas se falhar, cria som simples
            backgroundMusic.play().catch(() => {
                createSimpleRomanticSound();
            });
            this.classList.add('playing');
            this.textContent = '🎶';
            isPlaying = true;
        }
    });
    
    // Auto-play suave após interação do usuário
    document.addEventListener('click', function startMusicOnce(e) {
        if (!isPlaying && e.target.closest('.vintage-container')) {
            setTimeout(() => {
                backgroundMusic.play().catch(() => {
                    createSimpleRomanticSound();
                });
                musicToggle.classList.add('playing');
                musicToggle.textContent = '🎶';
                isPlaying = true;
            }, 1000);
            document.removeEventListener('click', startMusicOnce);
        }
    }, { once: true });
}

function createRomanticMelody(audioElement) {
    // Criar uma melodia romântica simples usando Web Audio API
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const duration = 30; // 30 segundos de música
    
    // Notas românticas mais altas e claras (dó maior - mais alegre)
    const notes = [523.25, 587.33, 659.25, 698.46, 783.99, 698.46, 659.25, 587.33]; // C5 D5 E5 F5 G5 F5 E5 D5
    const melody = [];
    
    // Criar padrão romântico mais variado
    for (let i = 0; i < 16; i++) {
        melody.push(notes[i % notes.length]);
    }
    
    // Gerar áudio
    const sampleRate = audioContext.sampleRate;
    const numSamples = duration * sampleRate;
    const buffer = audioContext.createBuffer(1, numSamples, sampleRate);
    const data = buffer.getChannelData(0);
    
    // Criar melodia mais forte e clara
    let noteIndex = 0;
    let noteTime = 0;
    const noteDuration = sampleRate * 0.75; // 0.75 segundos por nota (mais lento)
    
    for (let i = 0; i < numSamples; i++) {
        if (noteTime >= noteDuration) {
            noteIndex = (noteIndex + 1) % melody.length;
            noteTime = 0;
        }
        
        const frequency = melody[noteIndex];
        // Envelope mais forte e sustentado
        const envelope = Math.sin((noteTime / noteDuration) * Math.PI) * 0.8 + 0.2;
        // Adicionar harmônicos para som mais rico
        const fundamental = Math.sin(2 * Math.PI * frequency * i / sampleRate);
        const harmonic2 = Math.sin(4 * Math.PI * frequency * i / sampleRate) * 0.3;
        const harmonic3 = Math.sin(6 * Math.PI * frequency * i / sampleRate) * 0.1;
        
        data[i] = (fundamental + harmonic2 + harmonic3) * envelope * 0.3; // Volume aumentado para 0.3
        
        noteTime++;
    }
    
    // Converter para blob
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    
    // Criar URL do áudio
    const offlineContext = new OfflineAudioContext(1, numSamples, sampleRate);
    const offlineSource = offlineContext.createBufferSource();
    offlineSource.buffer = buffer;
    offlineSource.connect(offlineContext.destination);
    offlineSource.start();
    
    offlineContext.startRendering().then(renderedBuffer => {
        const wav = audioBufferToWav(renderedBuffer);
        const blob = new Blob([wav], { type: 'audio/wav' });
        const url = URL.createObjectURL(blob);
        
        audioElement.src = url;
    });
}

function audioBufferToWav(buffer) {
    const length = buffer.length;
    const arrayBuffer = new ArrayBuffer(44 + length * 2);
    const view = new DataView(arrayBuffer);
    
    // Header WAV
    const writeString = (offset, string) => {
        for (let i = 0; i < string.length; i++) {
            view.setUint8(offset + i, string.charCodeAt(i));
        }
    };
    
    writeString(0, 'RIFF');
    view.setUint32(4, 36 + length * 2, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, 22050, true);
    view.setUint32(28, 22050 * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, length * 2, true);
    
    // Dados do áudio
    const volume = 1.0; // Volume máximo para WAV
    let offset = 44;
    for (let i = 0; i < length; i++) {
        const sample = Math.max(-1, Math.min(1, buffer.getChannelData(0)[i] * volume));
        view.setInt16(offset, sample * 0x7FFF, true);
        offset += 2;
    }
    
    return arrayBuffer;
}

function createSimpleRomanticSound() {
    // Se falhar a música complexa, cria um som mais forte e claro
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Frequência mais alta e clara (dó maior)
    oscillator.frequency.value = 523.25; // C5 - mais brilhante
    oscillator.type = 'sine';
    
    // Fade in mais forte
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.4, audioContext.currentTime + 1); // Volume aumentado para 0.4
    gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 2);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 3);
}

// Sistema controlado de escrita
let isWriting = false;
let currentWritingVerse = null;

function initializeWritingButtons() {
    // Remover eventos de clique dos versos
    document.querySelectorAll('.verse').forEach(verse => {
        verse.style.cursor = 'default';
    });
    
    // Adicionar eventos aos botões
    document.querySelectorAll('.write-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const verseId = this.getAttribute('data-target');
            startWritingAnimation(verseId, this);
        });
    });
}

function startWritingAnimation(verseId, button) {
    // Verificar se já está escrevendo
    if (isWriting) {
        return;
    }
    
    isWriting = true;
    currentWritingVerse = verseId;
    
    // Desabilitar todos os botões
    document.querySelectorAll('.write-btn').forEach(btn => {
        btn.disabled = true;
    });
    
    // Mudar estado do botão atual
    button.classList.add('writing');
    button.textContent = 'Escrevendo...';
    
    // Encontrar o verso correspondente
    const verse = document.querySelector(`[data-verse="${verseId}"]`);
    if (verse) {
        createControlledWritingEffect(verse, button);
    }
}

function createControlledWritingEffect(verse, button) {
    const originalHTML = verse.innerHTML;
    verse.innerHTML = '';
    verse.style.color = '#8b0000';
    
    // Processar o HTML para extrair texto limpo
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = originalHTML;
    const textContent = tempDiv.textContent || tempDiv.innerText || '';
    
    let charIndex = 0;
    const writingSpeed = 25; // Velocidade ajustada
    
    const writingInterval = setInterval(() => {
        if (charIndex < textContent.length) {
            // Adicionar caractere por caractere
            verse.textContent += textContent[charIndex];
            charIndex++;
        } else {
            clearInterval(writingInterval);
            
            // Restaurar o HTML original após um tempo
            setTimeout(() => {
                verse.innerHTML = originalHTML;
                verse.style.color = '#4a3420';
                
                // Mudar o botão para "Pronto"
                button.classList.remove('writing');
                button.textContent = 'Pronto!';
                button.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
                button.style.borderColor = '#28a745';
                
                // Reabilitar botões (exceto o atual)
                document.querySelectorAll('.write-btn').forEach(btn => {
                    if (btn !== button) {
                        btn.disabled = false;
                    }
                });
                
                // Permitir próxima escrita após um tempo
                setTimeout(() => {
                    isWriting = false;
                    currentWritingVerse = null;
                }, 1000);
            }, 2000);
        }
    }, writingSpeed);
}

function createVintageEffects() {
    // Criar partículas de poeira dourada vintage
    const vintageContainer = document.querySelector('.vintage-container');
    
    setInterval(() => {
        if (Math.random() > 0.7) {
            const dust = document.createElement('div');
            dust.className = 'vintage-dust';
            dust.style.left = Math.random() * 100 + '%';
            dust.style.top = Math.random() * 100 + '%';
            dust.style.position = 'absolute';
            dust.style.width = '2px';
            dust.style.height = '2px';
            dust.style.background = '#8b6914';
            dust.style.borderRadius = '50%';
            dust.style.pointerEvents = 'none';
            dust.style.zIndex = '3';
            dust.style.animation = 'vintage-dust-float 8s ease-out forwards';
            
            if (!document.querySelector('#vintage-dust-style')) {
                const style = document.createElement('style');
                style.id = 'vintage-dust-style';
                style.textContent = `
                    @keyframes vintage-dust-float {
                        0% {
                            opacity: 0;
                            transform: translateY(0) scale(0);
                        }
                        20% {
                            opacity: 0.6;
                            transform: translateY(-10px) scale(1);
                        }
                        80% {
                            opacity: 0.6;
                            transform: translateY(-50px) scale(1);
                        }
                        100% {
                            opacity: 0;
                            transform: translateY(-100px) scale(0.5);
                        }
                    }
                `;
                document.head.appendChild(style);
            }
            
            vintageContainer.appendChild(dust);
            
            setTimeout(() => {
                dust.remove();
            }, 8000);
        }
    }, 2000);
}

function addClassicInteractions() {
    const loveLetter = document.querySelector('.love-letter');
    const signature = document.querySelector('.handwritten-signature');
    const sealWax = document.querySelector('.wax-seal');
    
    // Efeito de envelhecimento no papel ao passar o mouse
    loveLetter.addEventListener('mouseenter', function() {
        const parchment = document.querySelector('.parchment-background');
        parchment.style.filter = 'sepia(20%) brightness(95%)';
        parchment.style.transition = 'filter 0.5s ease';
    });
    
    loveLetter.addEventListener('mouseleave', function() {
        const parchment = document.querySelector('.parchment-background');
        parchment.style.filter = 'none';
    });
    
    // Efeito de brilho na assinatura
    signature.addEventListener('mouseenter', function() {
        this.style.textShadow = '0 0 15px rgba(139, 0, 0, 0.6)';
        this.style.transform = 'scale(1.05)';
        this.style.transition = 'all 0.3s ease';
    });
    
    signature.addEventListener('mouseleave', function() {
        this.style.textShadow = '1px 1px 2px rgba(139, 0, 0, 0.2)';
        this.style.transform = 'scale(1)';
    });
    
    // Efeito de selo de cera ao clicar
    sealWax.addEventListener('click', function() {
        this.style.animation = 'seal-press 0.8s ease-out';
        setTimeout(() => {
            this.style.animation = 'seal-glow 4s ease-in-out infinite alternate';
        }, 800);
    });
    
    // Adicionar estilo para o selo
    if (!document.querySelector('#seal-press-style')) {
        const style = document.createElement('style');
        style.id = 'seal-press-style';
        style.textContent = `
            @keyframes seal-press {
                0% { transform: scale(1); }
                50% { transform: scale(0.9); }
                100% { transform: scale(1); }
            }
        `;
        document.head.appendChild(style);
    }
    
    // REMOVIDO: Efeito de escrita ao clicar nos versos (agora controlado por botões)
}

function createFloatingRoses() {
    // Criar rosas adicionais flutuando
    setInterval(() => {
        if (Math.random() > 0.8) {
            const rose = document.createElement('div');
            rose.innerHTML = ['🌹', '🥀', '🌺'][Math.floor(Math.random() * 3)];
            rose.className = 'extra-rose';
            rose.style.position = 'absolute';
            rose.style.fontSize = (Math.random() * 1.5 + 1.5) + 'rem';
            rose.style.left = Math.random() * 100 + '%';
            rose.style.pointerEvents = 'none';
            rose.style.zIndex = '6';
            rose.style.opacity = '0.6';
            rose.style.animation = `rose-float ${Math.random() * 10 + 15}s infinite ease-in-out`;
            
            document.querySelector('.floating-roses').appendChild(rose);
            
            setTimeout(() => {
                rose.remove();
            }, 25000);
        }
    }, 5000);
}

function addCandlelightFlicker() {
    const candleGlow = document.querySelector('.candle-glow');
    
    // Simular luz de vela mais realista
    setInterval(() => {
        const intensity = 0.05 + Math.random() * 0.1;
        const scale = 0.9 + Math.random() * 0.2;
        const offsetX = (Math.random() - 0.5) * 20;
        const offsetY = (Math.random() - 0.5) * 20;
        
        candleGlow.style.opacity = intensity;
        candleGlow.style.transform = `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) scale(${scale})`;
        candleGlow.style.transition = 'all 0.2s ease';
    }, 150);
}

function addQuillAnimation() {
    const quill = document.querySelector('.quill');
    
    // Adicionar movimento de escrita
    setInterval(() => {
        quill.style.animation = 'quill-writing 3s ease-in-out';
        setTimeout(() => {
            quill.style.animation = 'quill-gentle-sway 6s ease-in-out infinite';
        }, 3000);
    }, 10000);
    
    // Adicionar estilo para animação de escrita
    if (!document.querySelector('#quill-writing-style')) {
        const style = document.createElement('style');
        style.id = 'quill-writing-style';
        style.textContent = `
            @keyframes quill-writing {
                0% { transform: rotate(45deg) translateY(0); }
                25% { transform: rotate(30deg) translateY(10px); }
                50% { transform: rotate(60deg) translateY(5px); }
                75% { transform: rotate(35deg) translateY(15px); }
                100% { transform: rotate(45deg) translateY(0); }
            }
        `;
        document.head.appendChild(style);
    }
}

function createInkDrops() {
    const inkWell = document.querySelector('.ink-well');
    
    // Criar gotas de tinta periodicamente
    setInterval(() => {
        if (Math.random() > 0.9) {
            const inkDrop = document.createElement('div');
            inkDrop.className = 'ink-drop';
            inkDrop.style.position = 'absolute';
            inkDrop.style.width = '4px';
            inkDrop.style.height = '4px';
            inkDrop.style.background = '#1a0e08';
            inkDrop.style.borderRadius = '50% 0 50% 50%';
            inkDrop.style.transform = 'rotate(45deg)';
            inkDrop.style.left = '50%';
            inkDrop.style.top = '50%';
            inkDrop.style.pointerEvents = 'none';
            inkDrop.style.zIndex = '11';
            inkDrop.style.animation = 'ink-drop-fall 2s ease-in forwards';
            
            if (!document.querySelector('#ink-drop-style')) {
                const style = document.createElement('style');
                style.id = 'ink-drop-style';
                style.textContent = `
                    @keyframes ink-drop-fall {
                        0% {
                            transform: translate(-50%, -50%) rotate(45deg) scale(0);
                            opacity: 0;
                        }
                        20% {
                            transform: translate(-50%, -30%) rotate(45deg) scale(1);
                            opacity: 1;
                        }
                        100% {
                            transform: translate(-50%, 100px) rotate(45deg) scale(0.8);
                            opacity: 0;
                        }
                    }
                `;
                document.head.appendChild(style);
            }
            
            inkWell.appendChild(inkDrop);
            
            setTimeout(() => {
                inkDrop.remove();
            }, 2000);
        }
    }, 4000);
}

function addSealWaxEffect() {
    const waxSeal = document.querySelector('.wax-seal');
    
    // Adicionar brilho periódico no selo
    setInterval(() => {
        waxSeal.style.boxShadow = '0 5px 25px rgba(139, 0, 0, 0.8), inset 0 -2px 8px rgba(0, 0, 0, 0.4)';
        setTimeout(() => {
            waxSeal.style.boxShadow = '0 5px 15px rgba(139, 0, 0, 0.4), inset 0 -2px 5px rgba(0, 0, 0, 0.3)';
        }, 500);
    }, 6000);
}

// Adicionar efeito de página virando
document.addEventListener('keydown', function(e) {
    if (e.key === ' ' && e.target.tagName !== 'INPUT') {
        e.preventDefault();
        flipPage();
    }
});

function flipPage() {
    const loveLetter = document.querySelector('.love-letter');
    
    loveLetter.style.animation = 'page-flip 1s ease-in-out';
    
    if (!document.querySelector('#page-flip-style')) {
        const style = document.createElement('style');
        style.id = 'page-flip-style';
        style.textContent = `
            @keyframes page-flip {
                0% { transform: rotateY(0deg); }
                50% { transform: rotateY(90deg); }
                100% { transform: rotateY(0deg); }
            }
        `;
        document.head.appendChild(style);
    }
    
    setTimeout(() => {
        loveLetter.style.animation = '';
    }, 1000);
}

// Criar efeito de antiguidade no carregamento
window.addEventListener('load', function() {
    const vintageContainer = document.querySelector('.vintage-container');
    vintageContainer.style.opacity = '0';
    vintageContainer.style.filter = 'sepia(50%)';
    
    setTimeout(() => {
        vintageContainer.style.transition = 'opacity 2s ease, filter 2s ease';
        vintageContainer.style.opacity = '1';
        vintageContainer.style.filter = 'sepia(0%)';
    }, 500);
});

// Adicionar sombras de texto vintage
document.querySelectorAll('.verse, .devotion-text').forEach(element => {
    element.style.textShadow = '1px 1px 2px rgba(139, 69, 19, 0.1)';
});

// Efeito de quebra de página aleatória
document.addEventListener('click', function(e) {
    if (e.target.closest('.love-letter') && Math.random() > 0.9) {
        createPaperTear(e.clientX, e.clientY);
    }
});

function createPaperTear(x, y) {
    const tear = document.createElement('div');
    tear.style.position = 'fixed';
    tear.style.left = x + 'px';
    tear.style.top = y + 'px';
    tear.style.width = '20px';
    tear.style.height = '20px';
    tear.style.background = '#d4c4a8';
    tear.style.borderRadius = '50%';
    tear.style.pointerEvents = 'none';
    tear.style.zIndex = '1000';
    tear.style.animation = 'paper-tear 0.5s ease-out forwards';
    
    if (!document.querySelector('#paper-tear-style')) {
        const style = document.createElement('style');
        style.id = 'paper-tear-style';
        style.textContent = `
            @keyframes paper-tear {
                0% {
                    transform: translate(-50%, -50%) scale(0);
                    opacity: 1;
                }
                100% {
                    transform: translate(-50%, -50%) scale(2);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(tear);
    
    setTimeout(() => {
        tear.remove();
    }, 500);
}

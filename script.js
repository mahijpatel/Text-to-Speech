// ...existing code...
document.getElementById('pauseBtn').addEventListener('click', function() {
    window.speechSynthesis.pause();
});

document.getElementById('stopBtn').addEventListener('click', function() {
    window.speechSynthesis.cancel();
});
// ...existing code...class TextToSpeechApp {
    constructor() {
        this.synthesis = window.speechSynthesis;
        this.utterance = null;
        this.isPlaying = false;
        this.isPaused = false;
        this.currentText = '';
        this.autoReadTimeout = null;
        this.autoReadDelay = 1000; // 1 second delay after typing stops
        this.isPreWarmed = false;
        
        this.initializeElements();
        this.initializeEventListeners();
        this.loadVoices();
        this.updateWordCount();
        this.preWarmSpeechSynthesis();
    }

    initializeElements() {
        // Main elements
        this.textInput = document.getElementById('textInput');
        this.languageSelect = document.getElementById('languageSelect');
        this.voiceSelect = document.getElementById('voiceSelect');
        this.speedControl = document.getElementById('speedControl');
        this.pitchControl = document.getElementById('pitchControl');
        this.speedValue = document.getElementById('speedValue');
        this.pitchValue = document.getElementById('pitchValue');
        this.wordCount = document.getElementById('wordCount');
        
        // Buttons
        this.playBtn = document.getElementById('playBtn');
        this.replayBtn = document.getElementById('replayBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.clearBtn = document.getElementById('clearBtn');
        
        // Feature toggles
        this.autoReadToggle = document.getElementById('autoReadToggle');
        this.cursorFollowToggle = document.getElementById('cursorFollowToggle');
        
        // Status elements
        this.statusMessage = document.getElementById('statusMessage');
        this.progressBar = document.getElementById('progressBar');
        this.progressFill = document.getElementById('progressFill');
    }

    initializeEventListeners() {
        // Text input events
        this.textInput.addEventListener('input', () => {
            this.updateWordCount();
            this.handleAutoRead();
            // Update button states when text changes
            this.updatePlaybackState(this.isPlaying, this.isPaused);
        });

        this.textInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                e.preventDefault();
                this.playText();
            }
        });

        // Language selection
        this.languageSelect.addEventListener('change', () => {
            this.loadVoicesForLanguage(this.languageSelect.value);
            this.updateStatus('Language changed', 'success');
        });

        // Voice selection
        this.voiceSelect.addEventListener('change', () => {
            // Update cached voice for faster access
            if (this.voiceSelect.value) {
                const voices = this.synthesis.getVoices();
                const selectedVoice = voices.find(voice => voice.name === this.voiceSelect.value);
                if (selectedVoice) {
                    this.selectedVoice = selectedVoice;
                }
            }
            this.updateStatus('Voice changed', 'success');
        });

        // Speed and pitch controls
        this.speedControl.addEventListener('input', (e) => {
            this.speedValue.textContent = e.target.value;
            if (this.isPlaying) {
                this.updateUtteranceSettings();
            }
        });

        this.pitchControl.addEventListener('input', (e) => {
            this.pitchValue.textContent = e.target.value;
            if (this.isPlaying) {
                this.updateUtteranceSettings();
            }
        });

        // Playback controls
        this.playBtn.addEventListener('click', () => this.playText());
        this.replayBtn.addEventListener('click', () => this.replayText());
        this.pauseBtn.addEventListener('click', () => this.pauseText());
        this.stopBtn.addEventListener('click', () => this.stopText());
        this.clearBtn.addEventListener('click', () => this.clearText());

        // Feature toggles
        this.autoReadToggle.addEventListener('change', () => {
            if (!this.autoReadToggle.checked) {
                this.clearAutoReadTimeout();
            }
        });

        // Speech synthesis events
        this.synthesis.addEventListener('voiceschanged', () => this.loadVoices());
        this.synthesis.addEventListener('start', () => this.onSpeechStart());
        this.synthesis.addEventListener('end', () => this.onSpeechEnd());
        this.synthesis.addEventListener('pause', () => this.onSpeechPause());
        this.synthesis.addEventListener('resume', () => this.onSpeechResume());
        this.synthesis.addEventListener('error', (e) => this.onSpeechError(e));
    }

    loadVoices() {
        const voices = this.synthesis.getVoices();
        const englishVoices = voices.filter(voice => 
            voice.lang.startsWith('en') && !voice.localService
        );
        const hindiVoices = voices.filter(voice => 
            voice.lang.startsWith('hi') && !voice.localService
        );

        // Clear existing options
        this.voiceSelect.innerHTML = '';

        if (englishVoices.length === 0 && hindiVoices.length === 0) {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = 'No English or Hindi voices available';
            this.voiceSelect.appendChild(option);
            return;
        }

        // Add default option
        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = 'Select a voice...';
        this.voiceSelect.appendChild(option);

        // Add English voices
        if (englishVoices.length > 0) {
            const englishGroup = document.createElement('optgroup');
            englishGroup.label = 'English Voices';
            englishVoices.forEach(voice => {
                const option = document.createElement('option');
                option.value = voice.name;
                option.textContent = `${voice.name} (English)`;
                englishGroup.appendChild(option);
            });
            this.voiceSelect.appendChild(englishGroup);
        }

        // Add Hindi voices
        if (hindiVoices.length > 0) {
            const hindiGroup = document.createElement('optgroup');
            hindiGroup.label = 'Hindi Voices';
            hindiVoices.forEach(voice => {
                const option = document.createElement('option');
                option.value = voice.name;
                option.textContent = `${voice.name} (Hindi)`;
                hindiGroup.appendChild(option);
            });
            this.voiceSelect.appendChild(hindiGroup);
        }

        // Select first available voice by default for faster access
        const allVoices = [...englishVoices, ...hindiVoices];
        if (allVoices.length > 0) {
            this.voiceSelect.value = allVoices[0].name;
            // Pre-select the voice to reduce lag
            this.selectedVoice = allVoices[0];
        }
    }

    loadVoicesForLanguage(languageCode) {
        if (!languageCode) {
            this.voiceSelect.innerHTML = '<option value="">Select language first...</option>';
            this.voiceSelect.disabled = true;
            this.selectedVoice = null;
            return;
        }

        const filteredVoices = this.allVoices.filter(voice => 
            voice.lang.startsWith(languageCode)
        );

        // Clear existing options
        this.voiceSelect.innerHTML = '';

        if (filteredVoices.length === 0) {
            this.voiceSelect.innerHTML = `<option value="">No ${languageCode === 'en' ? 'English' : 'Hindi'} voices available</option>`;
            this.voiceSelect.disabled = true;
            this.selectedVoice = null;
            return;
        }

        // Add default option
        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = `Select ${languageCode === 'en' ? 'English' : 'Hindi'} voice...`;
        this.voiceSelect.appendChild(defaultOption);

        // Add voice options
        filteredVoices.forEach(voice => {
            const option = document.createElement('option');
            option.value = voice.name;
            option.textContent = `${voice.name} (${languageCode === 'en' ? 'English' : 'Hindi'})`;
            this.voiceSelect.appendChild(option);
        });

        // Enable voice selection
        this.voiceSelect.disabled = false;
        
        // Select first available voice by default
        if (filteredVoices.length > 0) {
            this.voiceSelect.value = filteredVoices[0].name;
            this.selectedVoice = filteredVoices[0];
        }
    }

    createUtterance(text) {
        if (!this.synthesis) {
            this.updateStatus('Speech synthesis not supported in this browser', 'error');
            return null;
        }

        const utterance = new SpeechSynthesisUtterance(text);
        
        // Set voice immediately if available (optimized)
        if (this.selectedVoice) {
            utterance.voice = this.selectedVoice;
        } else if (this.voiceSelect.value) {
            const voices = this.synthesis.getVoices();
            const selectedVoice = voices.find(voice => voice.name === this.voiceSelect.value);
            if (selectedVoice) {
                utterance.voice = selectedVoice;
                this.selectedVoice = selectedVoice; // Cache for next time
            }
        }

        // Set rate and pitch with optimized defaults
        utterance.rate = parseFloat(this.speedControl.value);
        utterance.pitch = parseFloat(this.pitchControl.value);

        // Set language automatically based on selected voice
        if (this.selectedVoice) {
            utterance.lang = this.selectedVoice.lang;
        } else {
            utterance.lang = 'en-US'; // Default fallback
        }
        
        // Optimize for faster start
        utterance.volume = 1.0;

        return utterance;
    }

    playText() {
        const text = this.textInput.value.trim();
        
        if (!text) {
            this.updateStatus('Please enter some text to speak', 'error');
            return;
        }

        if (this.isPlaying && !this.isPaused) {
            this.updateStatus('Already playing text', 'info');
            return;
        }

        try {
            // Immediate feedback
            this.updateStatus('Preparing speech...', 'info');
            this.updatePlaybackState(true, false);
            
            if (this.isPaused) {
                this.synthesis.resume();
                this.isPaused = false;
                this.updateStatus('Resuming speech...', 'info');
            } else {
                this.stopText(); // Stop any current speech
                
                // Create utterance with optimized settings
                this.utterance = this.createUtterance(text);
                if (!this.utterance) return;

                this.currentText = text;
                
                // Pre-warm the speech synthesis
                this.synthesis.speak(this.utterance);
                
                // Show progress immediately
                this.showProgressBar();
            }
            
        } catch (error) {
            this.updateStatus(`Error playing text: ${error.message}`, 'error');
            this.updatePlaybackState(false, false);
        }
    }

    pauseText() {
        if (!this.isPlaying || this.isPaused) return;

        try {
            this.synthesis.pause();
            this.isPaused = true;
            this.updatePlaybackState(true, true);
            this.updateStatus('Text paused', 'info');
        } catch (error) {
            this.updateStatus(`Error pausing: ${error.message}`, 'error');
        }
    }

    stopText() {
        if (!this.isPlaying) return;

        try {
            this.synthesis.cancel();
            this.isPlaying = false;
            this.isPaused = false;
            this.utterance = null;
            this.updatePlaybackState(false, false);
            this.updateStatus('Text stopped', 'info');
            this.hideProgressBar();
        } catch (error) {
            this.updateStatus(`Error stopping: ${error.message}`, 'error');
        }
    }

    replayText() {
        const text = this.textInput.value.trim();
        
        if (!text) {
            this.updateStatus('Please enter some text to replay', 'error');
            return;
        }

        try {
            this.stopText(); // Stop any current speech
            
            this.utterance = this.createUtterance(text);
            if (!this.utterance) return;

            this.currentText = text;
            this.synthesis.speak(this.utterance);

            this.updatePlaybackState(true, false);
            this.updateStatus('Replaying text...', 'info');
            this.showProgressBar();
            
        } catch (error) {
            this.updateStatus(`Error replaying text: ${error.message}`, 'error');
        }
    }

    clearText() {
        // Stop any current speech when clearing text
        if (this.isPlaying) {
            this.stopText();
        }
        
        this.textInput.value = '';
        this.updateWordCount();
        this.clearAutoReadTimeout();
        this.updateStatus('Text cleared', 'success');
    }

    updateUtteranceSettings() {
        if (this.utterance && this.isPlaying) {
            this.utterance.rate = parseFloat(this.speedControl.value);
            this.utterance.pitch = parseFloat(this.pitchControl.value);
        }
    }

    updatePlaybackState(isPlaying, isPaused) {
        this.isPlaying = isPlaying;
        this.isPaused = isPaused;

        // Fix button states - only disable play when actively speaking
        this.playBtn.disabled = isPlaying && !isPaused;
        this.replayBtn.disabled = !this.textInput.value.trim(); // Enable when there's text
        this.pauseBtn.disabled = !isPlaying || isPaused;
        this.stopBtn.disabled = !isPlaying;

        // Update button states
        if (isPlaying && !isPaused) {
            this.playBtn.innerHTML = '<span class="btn-icon">⏸️</span><span class="btn-text">Playing</span>';
            this.playBtn.classList.add('btn-success');
        } else if (isPaused) {
            this.playBtn.innerHTML = '<span class="btn-icon">▶️</span><span class="btn-text">Resume</span>';
            this.playBtn.classList.remove('btn-success');
        } else {
            this.playBtn.innerHTML = '<span class="btn-icon">▶️</span><span class="btn-text">Play</span>';
            this.playBtn.classList.remove('btn-success');
        }
    }

    handleAutoRead() {
        if (!this.autoReadToggle.checked) return;

        this.clearAutoReadTimeout();
        
        this.autoReadTimeout = setTimeout(() => {
            const text = this.textInput.value.trim();
            if (text && !this.isPlaying) {
                this.autoReadCurrentWord();
            }
        }, this.autoReadDelay);
    }

    autoReadCurrentWord() {
        if (!this.cursorFollowToggle.checked) return;

        const cursorPosition = this.textInput.selectionStart;
        const text = this.textInput.value;
        
        if (cursorPosition === 0 || cursorPosition > text.length) return;

        // Find the word at cursor position
        const beforeCursor = text.substring(0, cursorPosition);
        const afterCursor = text.substring(cursorPosition);
        
        // Find word boundaries
        const wordStart = beforeCursor.lastIndexOf(' ') + 1;
        const wordEnd = afterCursor.indexOf(' ') === -1 ? text.length : cursorPosition + afterCursor.indexOf(' ');
        
        const currentWord = text.substring(wordStart, wordEnd).trim();
        
        if (currentWord && currentWord.length > 0) {
            // Create a temporary utterance for the current word
            const wordUtterance = this.createUtterance(currentWord);
            if (wordUtterance) {
                wordUtterance.rate = Math.min(parseFloat(this.speedControl.value) * 1.2, 2.0);
                this.synthesis.speak(wordUtterance);
            }
        }
    }

    clearAutoReadTimeout() {
        if (this.autoReadTimeout) {
            clearTimeout(this.autoReadTimeout);
            this.autoReadTimeout = null;
        }
    }

    updateWordCount() {
        const text = this.textInput.value.trim();
        const words = text ? text.split(/\s+/).length : 0;
        this.wordCount.textContent = words;
    }

    updateStatus(message, type = 'info') {
        this.statusMessage.textContent = message;
        this.statusMessage.className = `status-message ${type}`;
        
        // Auto-hide success messages after 3 seconds
        if (type === 'success') {
            setTimeout(() => {
                if (this.statusMessage.textContent === message) {
                    this.statusMessage.textContent = '';
                    this.statusMessage.className = 'status-message';
                }
            }, 3000);
        }
    }

    showProgressBar() {
        this.progressBar.style.display = 'block';
        this.progressFill.style.width = '0%';
        
        // Simulate progress (since Web Speech API doesn't provide real-time progress)
        let progress = 0;
        const progressInterval = setInterval(() => {
            if (!this.isPlaying) {
                clearInterval(progressInterval);
                return;
            }
            
            progress += Math.random() * 15;
            if (progress > 100) progress = 100;
            
            this.progressFill.style.width = `${progress}%`;
            
            if (progress >= 100) {
                clearInterval(progressInterval);
            }
        }, 200);
    }

    hideProgressBar() {
        this.progressBar.style.display = 'none';
        this.progressFill.style.width = '0%';
    }

    preWarmSpeechSynthesis() {
        // Pre-warm the speech synthesis engine to reduce lag
        if (this.synthesis && !this.isPreWarmed) {
            try {
                // Create a minimal utterance to warm up the engine
                const warmUpUtterance = new SpeechSynthesisUtterance('');
                warmUpUtterance.lang = 'en-US';
                warmUpUtterance.volume = 0; // Silent warm-up
                
                warmUpUtterance.onend = () => {
                    this.isPreWarmed = true;
                    console.log('Speech synthesis engine pre-warmed');
                };
                
                this.synthesis.speak(warmUpUtterance);
                this.synthesis.cancel(); // Cancel immediately
                
            } catch (error) {
                console.log('Pre-warming failed:', error);
            }
        }
    }

    // Speech synthesis event handlers
    onSpeechStart() {
        this.isPlaying = true;
        this.updatePlaybackState(true, false);
        this.updateStatus('Speech started', 'success');
    }

    onSpeechEnd() {
        this.isPlaying = false;
        this.isPaused = false;
        this.utterance = null;
        this.updatePlaybackState(false, false);
        this.updateStatus('Speech completed', 'success');
        this.hideProgressBar();
    }

    onSpeechPause() {
        this.isPaused = true;
        this.updatePlaybackState(true, true);
        this.updateStatus('Speech paused', 'info');
    }

    onSpeechResume() {
        this.isPaused = false;
        this.updatePlaybackState(true, false);
        this.updateStatus('Speech resumed', 'info');
    }

    onSpeechError(event) {
        this.isPlaying = false;
        this.isPaused = false;
        this.utterance = null;
        this.updatePlaybackState(false, false);
        this.updateStatus(`Speech error: ${event.error}`, 'error');
        this.hideProgressBar();
    }
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Check if speech synthesis is supported
    if (!window.speechSynthesis) {
        alert('Speech synthesis is not supported in this browser. Please use a modern browser like Chrome, Firefox, or Edge.');
        return;
    }

    // Create and initialize the app
    const app = new TextToSpeechApp();
    
    // Add some helpful keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + Enter to play
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            app.playText();
        }
        
        // Ctrl/Cmd + Space to pause/resume
        if ((e.ctrlKey || e.metaKey) && e.key === ' ') {
            e.preventDefault();
            if (app.isPlaying && !app.isPaused) {
                app.pauseText();
            } else if (app.isPaused) {
                app.playText();
            }
        }
        
        // Escape to stop
        if (e.key === 'Escape') {
            app.stopText();
        }
    });

    // Add helpful tooltips
    const addTooltip = (element, text) => {
        element.title = text;
    };

    addTooltip(app.playBtn, 'Play text (Ctrl+Enter)');
    addTooltip(app.replayBtn, 'Replay the current text');
    addTooltip(app.pauseBtn, 'Pause/Resume (Ctrl+Space)');
    addTooltip(app.stopBtn, 'Stop (Esc)');
    addTooltip(app.clearBtn, 'Clear all text');
    addTooltip(app.autoReadToggle, 'Automatically read words as you type');
    addTooltip(app.cursorFollowToggle, 'Read the word at cursor position');

    // Check for demo text from demo page
    const demoText = localStorage.getItem('demoText');
    if (demoText) {
        localStorage.removeItem('demoText');
        app.textInput.value = demoText;
        app.updateWordCount();
        app.updateStatus('Demo text loaded! Click play to hear it spoken aloud.', 'success');
    } else {
        // Show welcome message
        setTimeout(() => {
            app.updateStatus('Welcome! Start typing to hear your text read aloud automatically.', 'success');
        }, 1000);
    }
});

// Handle page visibility changes to pause speech when tab is not active
document.addEventListener('visibilitychange', () => {
    if (document.hidden && window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.pause();
    }
});

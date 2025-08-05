// ===== PODCAST PLAYER RSS =====

class PodcastPlayer {
    constructor() {
        this.isOpen = false;
        this.isPlaying = false;
        this.currentEpisodeIndex = 0;
        this.episodes = [];
        this.audio = null;
        this.currentTime = 0;
        this.duration = 0;
        this.volume = 0.5;
        
        // RSS Feed URL - substitua pela URL real do seu podcast
        this.rssUrl = 'https://feeds.example.com/cinema-naraca-podcast'; // URL de exemplo
        
        this.init();
    }
    
    init() {
        this.setupElements();
        this.setupEventListeners();
        this.loadPodcastFeed();
    }
    
    setupElements() {
        // Player elements
        this.playerToggle = document.getElementById('podcast-toggle');
        this.player = document.getElementById('podcast-player');
        this.closeBtn = document.getElementById('podcast-close');
        this.audio = document.getElementById('podcast-audio');
        
        // Control elements
        this.playPauseBtn = document.getElementById('play-pause');
        this.prevBtn = document.getElementById('prev-episode');
        this.nextBtn = document.getElementById('next-episode');
        this.progressBar = document.querySelector('.progress-bar');
        this.progressFill = document.getElementById('progress-fill');
        this.currentTimeEl = document.querySelector('.current-time');
        this.totalTimeEl = document.querySelector('.total-time');
        this.volumeSlider = document.getElementById('volume-slider');
        
        // Episode info elements
        this.episodeTitle = document.querySelector('.episode-title');
        this.episodeDescription = document.querySelector('.episode-description');
        this.episodeDate = document.querySelector('.episode-date');
        this.episodesList = document.querySelector('.episodes-container');
    }
    
    setupEventListeners() {
        // Player toggle
        this.playerToggle.addEventListener('click', () => this.togglePlayer());
        this.closeBtn.addEventListener('click', () => this.closePlayer());
        
        // Audio controls
        this.playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        this.prevBtn.addEventListener('click', () => this.previousEpisode());
        this.nextBtn.addEventListener('click', () => this.nextEpisode());
        
        // Progress bar
        this.progressBar.addEventListener('click', (e) => this.seekTo(e));
        
        // Volume control
        this.volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value));
        
        // Audio events
        this.audio.addEventListener('loadedmetadata', () => this.updateDuration());
        this.audio.addEventListener('timeupdate', () => this.updateProgress());
        this.audio.addEventListener('ended', () => this.onEpisodeEnded());
        this.audio.addEventListener('error', (e) => this.onAudioError(e));
        
        // Close player when clicking outside
        document.addEventListener('click', (e) => {
            if (this.isOpen && !this.player.contains(e.target) && !this.playerToggle.contains(e.target)) {
                this.closePlayer();
            }
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }
    
    async loadPodcastFeed() {
        try {
            this.showLoading();
            
            // Como não temos uma URL RSS real, vamos simular dados de podcast
            // Em um ambiente real, você usaria um proxy CORS ou API para buscar o RSS
            const mockEpisodes = await this.getMockEpisodes();
            
            this.episodes = mockEpisodes;
            this.displayEpisodes();
            this.loadEpisode(0);
            
        } catch (error) {
            console.error('Erro ao carregar podcast:', error);
            this.showError('Erro ao carregar episódios do podcast');
        }
    }
    
    async getMockEpisodes() {
        // Simula dados de um feed RSS real
        // Em produção, substitua por uma chamada real à API RSS
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve([
                    {
                        title: "Cinema Independente no Brasil: Desafios e Oportunidades",
                        description: "Neste episódio, discutimos os principais desafios enfrentados pelos cineastas independentes brasileiros e as oportunidades emergentes no mercado audiovisual nacional.",
                        audioUrl: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav", // URL de exemplo
                        pubDate: "2024-01-15",
                        duration: "45:30"
                    },
                    {
                        title: "A Representatividade no Cinema Nacional",
                        description: "Uma conversa profunda sobre a importância da diversidade e representatividade nas produções cinematográficas brasileiras contemporâneas.",
                        audioUrl: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav", // URL de exemplo
                        pubDate: "2024-01-08",
                        duration: "38:45"
                    },
                    {
                        title: "Tecnologia e Futuro do Audiovisual",
                        description: "Exploramos como as novas tecnologias estão transformando a produção audiovisual e o que esperar do futuro do cinema.",
                        audioUrl: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav", // URL de exemplo
                        pubDate: "2024-01-01",
                        duration: "52:15"
                    },
                    {
                        title: "Financiamento de Projetos Audiovisuais",
                        description: "Dicas práticas e estratégias para conseguir financiamento para seus projetos cinematográficos no Brasil.",
                        audioUrl: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav", // URL de exemplo
                        pubDate: "2023-12-25",
                        duration: "41:20"
                    },
                    {
                        title: "Mulheres no Cinema: Quebrando Barreiras",
                        description: "Celebramos as conquistas das mulheres no cinema brasileiro e discutimos os desafios que ainda precisam ser superados.",
                        audioUrl: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav", // URL de exemplo
                        pubDate: "2023-12-18",
                        duration: "47:10"
                    }
                ]);
            }, 1000);
        });
    }
    
    showLoading() {
        this.episodesList.innerHTML = `
            <div class="loading-spinner">
                <i class="fas fa-spinner"></i>
                <span>Carregando episódios...</span>
            </div>
        `;
    }
    
    showError(message) {
        this.episodesList.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <p>${message}</p>
            </div>
        `;
    }
    
    displayEpisodes() {
        this.episodesList.innerHTML = '';
        
        this.episodes.forEach((episode, index) => {
            const episodeEl = document.createElement('div');
            episodeEl.className = `episode-item ${index === this.currentEpisodeIndex ? 'active' : ''}`;
            episodeEl.innerHTML = `
                <div class="episode-item-title">${episode.title}</div>
                <div class="episode-item-date">${this.formatDate(episode.pubDate)} • ${episode.duration}</div>
            `;
            
            episodeEl.addEventListener('click', () => this.loadEpisode(index));
            this.episodesList.appendChild(episodeEl);
        });
    }
    
    loadEpisode(index) {
        if (index < 0 || index >= this.episodes.length) return;
        
        this.currentEpisodeIndex = index;
        const episode = this.episodes[index];
        
        // Update episode info
        this.episodeTitle.textContent = episode.title;
        this.episodeDescription.textContent = episode.description;
        this.episodeDate.textContent = this.formatDate(episode.pubDate);
        
        // Load audio
        this.audio.src = episode.audioUrl;
        this.audio.load();
        
        // Update episodes list
        this.updateEpisodesList();
        
        // Reset player state
        this.isPlaying = false;
        this.updatePlayPauseButton();
        this.resetProgress();
    }
    
    updateEpisodesList() {
        const episodeItems = this.episodesList.querySelectorAll('.episode-item');
        episodeItems.forEach((item, index) => {
            item.classList.toggle('active', index === this.currentEpisodeIndex);
        });
    }
    
    togglePlayer() {
        if (this.isOpen) {
            this.closePlayer();
        } else {
            this.openPlayer();
        }
    }
    
    openPlayer() {
        this.isOpen = true;
        this.player.classList.add('active');
        this.playerToggle.classList.add('active');
    }
    
    closePlayer() {
        this.isOpen = false;
        this.player.classList.remove('active');
        this.playerToggle.classList.remove('active');
    }
    
    togglePlayPause() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }
    
    async play() {
        try {
            await this.audio.play();
            this.isPlaying = true;
            this.updatePlayPauseButton();
            this.playerToggle.classList.add('playing');
        } catch (error) {
            console.error('Erro ao reproduzir áudio:', error);
            this.showNotification('Erro ao reproduzir episódio', 'error');
        }
    }
    
    pause() {
        this.audio.pause();
        this.isPlaying = false;
        this.updatePlayPauseButton();
        this.playerToggle.classList.remove('playing');
    }
    
    updatePlayPauseButton() {
        const icon = this.playPauseBtn.querySelector('i');
        if (this.isPlaying) {
            icon.className = 'fas fa-pause';
            this.playPauseBtn.setAttribute('aria-label', 'Pausar');
        } else {
            icon.className = 'fas fa-play';
            this.playPauseBtn.setAttribute('aria-label', 'Reproduzir');
        }
    }
    
    previousEpisode() {
        if (this.currentEpisodeIndex > 0) {
            this.loadEpisode(this.currentEpisodeIndex - 1);
        }
    }
    
    nextEpisode() {
        if (this.currentEpisodeIndex < this.episodes.length - 1) {
            this.loadEpisode(this.currentEpisodeIndex + 1);
        }
    }
    
    seekTo(event) {
        const rect = this.progressBar.getBoundingClientRect();
        const percent = (event.clientX - rect.left) / rect.width;
        const seekTime = percent * this.duration;
        this.audio.currentTime = seekTime;
    }
    
    setVolume(value) {
        this.volume = value / 100;
        this.audio.volume = this.volume;
    }
    
    updateDuration() {
        this.duration = this.audio.duration;
        this.totalTimeEl.textContent = this.formatTime(this.duration);
    }
    
    updateProgress() {
        this.currentTime = this.audio.currentTime;
        const percent = (this.currentTime / this.duration) * 100;
        
        this.progressFill.style.width = `${percent}%`;
        this.currentTimeEl.textContent = this.formatTime(this.currentTime);
    }
    
    resetProgress() {
        this.progressFill.style.width = '0%';
        this.currentTimeEl.textContent = '0:00';
        this.totalTimeEl.textContent = '0:00';
    }
    
    onEpisodeEnded() {
        this.isPlaying = false;
        this.updatePlayPauseButton();
        this.playerToggle.classList.remove('playing');
        
        // Auto-play next episode
        if (this.currentEpisodeIndex < this.episodes.length - 1) {
            setTimeout(() => {
                this.nextEpisode();
                this.play();
            }, 2000);
        }
    }
    
    onAudioError(error) {
        console.error('Erro no áudio:', error);
        this.showNotification('Erro ao carregar episódio', 'error');
        this.isPlaying = false;
        this.updatePlayPauseButton();
        this.playerToggle.classList.remove('playing');
    }
    
    handleKeyboard(event) {
        if (!this.isOpen) return;
        
        switch (event.code) {
            case 'Space':
                event.preventDefault();
                this.togglePlayPause();
                break;
            case 'ArrowLeft':
                event.preventDefault();
                this.audio.currentTime = Math.max(0, this.audio.currentTime - 10);
                break;
            case 'ArrowRight':
                event.preventDefault();
                this.audio.currentTime = Math.min(this.duration, this.audio.currentTime + 10);
                break;
            case 'ArrowUp':
                event.preventDefault();
                this.previousEpisode();
                break;
            case 'ArrowDown':
                event.preventDefault();
                this.nextEpisode();
                break;
            case 'Escape':
                event.preventDefault();
                this.closePlayer();
                break;
        }
    }
    
    formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    }
    
    showNotification(message, type = 'info') {
        // Reutiliza o sistema de notificações do main.js
        if (typeof showNotification === 'function') {
            showNotification(message, type);
        } else {
            console.log(`${type.toUpperCase()}: ${message}`);
        }
    }
    
    // Public methods for external control
    getCurrentEpisode() {
        return this.episodes[this.currentEpisodeIndex];
    }
    
    getPlayerState() {
        return {
            isOpen: this.isOpen,
            isPlaying: this.isPlaying,
            currentEpisode: this.currentEpisodeIndex,
            currentTime: this.currentTime,
            duration: this.duration,
            volume: this.volume
        };
    }
    
    setRSSUrl(url) {
        this.rssUrl = url;
        this.loadPodcastFeed();
    }
}

// Initialize podcast player when DOM is ready
let podcastPlayer;

document.addEventListener('DOMContentLoaded', function() {
    podcastPlayer = new PodcastPlayer();
    console.log('Podcast Player initialized successfully!');
});

// Global podcast utilities
window.CinemaPodcast = {
    getPlayer: () => podcastPlayer,
    getState: () => podcastPlayer ? podcastPlayer.getPlayerState() : null,
    setRSSUrl: (url) => podcastPlayer ? podcastPlayer.setRSSUrl(url) : null,
    play: () => podcastPlayer ? podcastPlayer.play() : null,
    pause: () => podcastPlayer ? podcastPlayer.pause() : null,
    openPlayer: () => podcastPlayer ? podcastPlayer.openPlayer() : null,
    closePlayer: () => podcastPlayer ? podcastPlayer.closePlayer() : null
};

console.log('Cinema na Raça - Podcast Player loaded successfully!');


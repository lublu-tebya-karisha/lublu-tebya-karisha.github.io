const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const message = document.getElementById('message');
const container = document.querySelector('.container');

let noClickCount = 0;
let isMoving = false;
let hasMoved = false;

noBtn.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1), left 0.3s cubic-bezier(0.4, 0, 0.2, 1), top 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease';

const noButtonPhrases = [
    'не пон',
    'ало 😡',
    'хватит нафик',
    'ругаться буду',
    'любимая ты чиво',
    'солнце((',
    '🙄🙄',
];

const originalNoText = 'Нет';

function changeNoButtonText() {
    noBtn.style.opacity = '0';
    
    setTimeout(() => {
        const randomPhrase = noButtonPhrases[Math.floor(Math.random() * noButtonPhrases.length)];
        noBtn.textContent = randomPhrase;
        
        noBtn.style.opacity = '1';
    }, 200);
}

function isOverlapping(buttonRect, containerRect) {
    return !(
        buttonRect.right < containerRect.left ||
        buttonRect.left > containerRect.right ||
        buttonRect.bottom < containerRect.top ||
        buttonRect.top > containerRect.bottom
    );
}

function moveNoButton() {
    if (isMoving) return;
    isMoving = true;
    
    const containerRect = container.getBoundingClientRect();
    const buttonRect = noBtn.getBoundingClientRect();
    
    let attempts = 0;
    let newX, newY;
    
    do {
        const maxX = window.innerWidth - buttonRect.width - 20;
        const maxY = window.innerHeight - buttonRect.height - 20;
        
        newX = Math.max(20, Math.random() * maxX);
        newY = Math.max(20, Math.random() * maxY);
        
        const testRect = {
            left: newX,
            top: newY,
            right: newX + buttonRect.width,
            bottom: newY + buttonRect.height
        };
        
        attempts++;
        
        if (!isOverlapping(testRect, containerRect) || attempts > 50) {
            break;
        }
    } while (attempts < 50);
    
    if (!hasMoved) {
        const currentRect = noBtn.getBoundingClientRect();
        noBtn.style.position = 'fixed';
        noBtn.style.left = currentRect.left + 'px';
        noBtn.style.top = currentRect.top + 'px';
        hasMoved = true;
        
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                noBtn.style.left = newX + 'px';
                noBtn.style.top = newY + 'px';
            });
        });
    } else {
        noBtn.style.left = newX + 'px';
        noBtn.style.top = newY + 'px';
    }
    
    setTimeout(() => {
        changeNoButtonText();
    }, 300);
    
    setTimeout(() => {
        isMoving = false;
    }, 300);
}

noBtn.addEventListener('mouseenter', () => {
    if (!isMoving) {
        moveNoButton();
    }
});

noBtn.addEventListener('click', (e) => {
    e.preventDefault();
    noClickCount++;
    moveNoButton();
    if (noClickCount === 3) {
        noBtn.textContent = 'неееее';
    } else if (noClickCount === 5) {
        noBtn.textContent = 'я сказал нет.';
    } else if (noClickCount === 7) {
        noBtn.textContent = 'хватит читерить играй по правилам!';
    }
});

function generatePhotos() {
    const photos = [];
    for (let i = 1; i <= 20; i++) {
        photos.push({
            id: i,
            url: `images/${i}.jpg`,
            placeholder: `Фото ${i}`,
            type: 'image'
        });
    }
    const videoFormats = ['mp4', 'webm', 'mov'];
    const videoNames = ['video', 'video1'];
    
    videoNames.forEach((name, index) => {
        videoFormats.forEach(format => {
            photos.push({
                id: `video-${name}-${format}`,
                url: `images/${name}.${format}`,
                placeholder: `Видео ${index + 1}`,
                type: 'video'
            });
        });
    });
    
    return photos;
}

const photos = generatePhotos();
const textOverlay = document.getElementById('textOverlay');
const overlay = document.getElementById('overlay');
const viewerOverlay = document.getElementById('viewerOverlay');
const finalOverlay = document.getElementById('finalOverlay');
const photoGrid = document.getElementById('photoGrid');
const confirmBtn = document.getElementById('confirmBtn');
const continueBtn = document.getElementById('continueBtn');
const viewerImage = document.getElementById('viewerImage');
const viewerClose = document.getElementById('viewerClose');
const viewerPrev = document.getElementById('viewerPrev');
const viewerNext = document.getElementById('viewerNext');
const viewerSelectBtn = document.getElementById('viewerSelectBtn');
let selectedPhotos = [];
let currentViewerPhotoId = null;
let existingPhotos = [];

function createPhotoGallery() {
    photoGrid.innerHTML = '';
    existingPhotos = [];
    
    photos.forEach((photo, index) => {
        const photoItem = document.createElement('div');
        photoItem.className = 'photo-item';
        if (photo.type === 'video') {
            photoItem.classList.add('video-item');
        }
        photoItem.dataset.photoId = photo.id;
        photoItem.dataset.photoType = photo.type || 'image';
        
        if (photo.type === 'video') {
            const video = document.createElement('video');
            video.src = photo.url;
            video.muted = true;
            video.playsInline = true;
            video.preload = 'metadata';
            
            video.onloadedmetadata = () => {
                existingPhotos.push(photo);
                video.currentTime = 0.1;
            };
            
            video.onerror = () => {
                if (photoItem.parentNode) {
                    photoItem.remove();
                }
            };
            
            const playIcon = document.createElement('div');
            playIcon.className = 'video-play-icon';
            playIcon.innerHTML = '▶';
            
            photoItem.appendChild(video);
            photoItem.appendChild(playIcon);
        } else {
            const img = document.createElement('img');
            img.src = photo.url;
            img.alt = photo.placeholder;
            img.loading = 'lazy';
            
            img.onerror = () => {
                if (photoItem.parentNode) {
                    photoItem.remove();
                }
            };
            
            img.onload = () => {
                existingPhotos.push(photo);
            };
            
            photoItem.appendChild(img);
        }
        
        photoItem.addEventListener('click', (e) => {
            if (!photoItem.classList.contains('selected') || e.target !== photoItem.querySelector('.selected::after')) {
                openPhotoViewer(photo.id);
            }
        });
        
        photoItem.addEventListener('dblclick', () => {
            togglePhotoSelection(photo.id, photoItem);
        });
        
        photoGrid.appendChild(photoItem);
    });
}

function openPhotoViewer(photoId) {
    const photo = photos.find(p => p.id === photoId);
    if (!photo) return;
    
    currentViewerPhotoId = photoId;
    
    viewerImage.style.display = 'none';
    const existingVideo = document.getElementById('viewerVideo');
    if (existingVideo) {
        existingVideo.remove();
    }
    
    if (photo.type === 'video') {
        const video = document.createElement('video');
        video.id = 'viewerVideo';
        video.src = photo.url;
        video.controls = true;
        video.className = 'viewer-video';
        video.style.display = 'block';
        
        const viewerContainer = viewerImage.parentElement;
        viewerContainer.appendChild(video);
        
        video.play().catch(() => {
        });
    } else {
        viewerImage.src = photo.url;
        viewerImage.style.display = 'block';
    }
    
    viewerOverlay.classList.add('show');
    updateViewerSelectButton();
}

function closePhotoViewer() {
    const video = document.getElementById('viewerVideo');
    if (video) {
        video.pause();
        video.currentTime = 0;
    }
    
    viewerOverlay.classList.remove('show');
    currentViewerPhotoId = null;
}

// Переключение выбора фото
function togglePhotoSelection(photoId, photoItem = null) {
    if (selectedPhotos.includes(photoId)) {
        selectedPhotos = selectedPhotos.filter(id => id !== photoId);
        if (photoItem) {
            photoItem.classList.remove('selected');
        }
    } else {
        selectedPhotos.push(photoId);
        if (photoItem) {
            photoItem.classList.add('selected');
        }
    }
    updateViewerSelectButton();
}

function updateViewerSelectButton() {
    if (!currentViewerPhotoId) return;
    
    const isSelected = selectedPhotos.includes(currentViewerPhotoId);
    viewerSelectBtn.textContent = isSelected ? 'убраттт' : 'выбраттт';
    viewerSelectBtn.classList.toggle('selected', isSelected);
}

function showPrevPhoto() {
    if (existingPhotos.length === 0) return;
    
    const currentIndex = existingPhotos.findIndex(p => p.id === currentViewerPhotoId);
    const prevIndex = currentIndex > 0 ? currentIndex - 1 : existingPhotos.length - 1;
    openPhotoViewer(existingPhotos[prevIndex].id);
}

function showNextPhoto() {
    if (existingPhotos.length === 0) return;
    
    const currentIndex = existingPhotos.findIndex(p => p.id === currentViewerPhotoId);
    const nextIndex = currentIndex < existingPhotos.length - 1 ? currentIndex + 1 : 0;
    openPhotoViewer(existingPhotos[nextIndex].id);
}

function showTextModal() {
    textOverlay.classList.add('show');
}

function showPhotoModal() {
    textOverlay.classList.remove('show');
    
    setTimeout(() => {
        overlay.classList.add('show');
        createPhotoGallery();
    }, 300);
}

function showFinalModal() {
    overlay.classList.remove('show');
    
    setTimeout(() => {
        finalOverlay.classList.add('show');
    }, 300);
}

function hidePhotoModal() {
    if (selectedPhotos.length > 0) {
        showFinalModal();
    } else {
        overlay.classList.remove('show');
    }
}

yesBtn.addEventListener('click', () => {
    container.style.opacity = '0';
    
    setTimeout(() => {
        yesBtn.style.display = 'none';
        noBtn.style.display = 'none';
        
        showTextModal();
    }, 400);
});

continueBtn.addEventListener('click', () => {
    showPhotoModal();
});

confirmBtn.addEventListener('click', () => {
    hidePhotoModal();
});
viewerClose.addEventListener('click', closePhotoViewer);
viewerPrev.addEventListener('click', showPrevPhoto);
viewerNext.addEventListener('click', showNextPhoto);
viewerSelectBtn.addEventListener('click', () => {
    if (currentViewerPhotoId) {
        const photoItem = document.querySelector(`[data-photo-id="${currentViewerPhotoId}"]`);
        togglePhotoSelection(currentViewerPhotoId, photoItem);
    }
});

viewerOverlay.addEventListener('click', (e) => {
    if (e.target === viewerOverlay) {
        closePhotoViewer();
    }
});

document.addEventListener('keydown', (e) => {
    if (!viewerOverlay.classList.contains('show')) return;
    
    if (e.key === 'Escape') {
        closePhotoViewer();
    } else if (e.key === 'ArrowLeft') {
        showPrevPhoto();
    } else if (e.key === 'ArrowRight') {
        showNextPhoto();
    }
});

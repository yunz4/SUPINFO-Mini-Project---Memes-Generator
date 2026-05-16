const canvas = document.getElementById('memeCanvas');
const ctx = canvas.getContext('2d');
const imageInput = document.getElementById('imageInput');
const topTextInput = document.getElementById('topText');
const bottomTextInput = document.getElementById('bottomText');
const downloadBtn = document.getElementById('downloadBtn');

let image = null;

// Charger l'image
imageInput.addEventListener('change', (e) => {
    const reader = new FileReader();
    reader.onload = () => {
        image = new Image();
        image.onload = () => drawMeme();
        image.src = reader.result;
    };
    reader.readAsDataURL(e.target.files[0]);
});

// Fonction de dessin (Aperçu en temps réel)
function drawMeme() {
    if (!image) return;

    // Ajuster la taille du canvas à l'image
    canvas.width = image.width;
    canvas.height = image.height;
    ctx.drawImage(image, 0, 0);

    // Style du texte
    ctx.fillStyle = 'white';
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 5;
    ctx.textAlign = 'center';
    ctx.font = '50px Impact';

    // Dessiner texte haut
    ctx.fillText(topTextInput.value, canvas.width / 2, 60);
    ctx.strokeText(topTextInput.value, canvas.width / 2, 60);

    // Dessiner texte bas
    ctx.fillText(bottomTextInput.value, canvas.width / 2, canvas.height - 20);
    ctx.strokeText(bottomTextInput.value, canvas.width / 2, canvas.height - 20);
}

// Écouteurs pour le texte
topTextInput.addEventListener('input', drawMeme);
bottomTextInput.addEventListener('input', drawMeme);

// Téléchargement
downloadBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'mon-meme.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
});

// Sauvegarder dans la galerie
function saveToGallery() {
    const memeData = canvas.toDataURL('image/png');
    let gallery = JSON.parse(localStorage.getItem('myMemes')) || [];
    
    // Ajouter le nouveau mème en tête de liste
    gallery.unshift(memeData);
    
    // Garder uniquement les 10 derniers mèmes
    if (gallery.length > 10) gallery.pop();
    
    localStorage.setItem('myMemes', JSON.stringify(gallery));
    loadGallery(); // Rafraîchir l'affichage
}

// Charger et afficher la galerie
function loadGallery() {
    const galleryContainer = document.getElementById('gallery');
    galleryContainer.innerHTML = ''; // Nettoyer
    const gallery = JSON.parse(localStorage.getItem('myMemes')) || [];
    
    gallery.forEach(imgData => {
        const img = document.createElement('img');
        img.src = imgData;
        img.style.width = '150px';
        img.style.margin = '10px';
        galleryContainer.appendChild(img);
    });
}

async function shareMeme() {
    const dataUrl = canvas.toDataURL('image/png');
    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], 'mon-meme.png', { type: 'image/png' });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
            await navigator.share({
                files: [file],
                title: 'Mon Mème',
                text: 'Regarde le mème que j\'ai créé !',
            });
        } catch (err) {
            console.error('Erreur de partage', err);
        }
    } else {
        alert("Votre navigateur ne supporte pas le partage direct. Utilisez le bouton Télécharger.");
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // --- Lightbox Logic ---
    const gallery = document.getElementById('gallery');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxTitle = document.getElementById('lightbox-title');
    const closeBtn = document.getElementById('close-btn');
    const backdrop = document.getElementById('backdrop');

    // Delegate event listener for gallery items (to handle dynamic items)
    gallery.addEventListener('click', (e) => {
        const item = e.target.closest('.item');
        if (item) {
            const img = item.querySelector('img');
            const title = item.querySelector('h3').innerText;
            const highResSrc = img.src;

            lightboxImg.src = highResSrc;
            lightboxTitle.innerText = title;

            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    });

    const closeLightbox = () => {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        setTimeout(() => { lightboxImg.src = ''; }, 300);
    };

    closeBtn.addEventListener('click', closeLightbox);
    backdrop.addEventListener('click', closeLightbox);

    // --- Dynamic Gallery Loading ---
    const loadGallery = async () => {
        try {
            const response = await fetch('/api/images');
            const images = await response.json();

            // Clear existing static items if any (optional, but good for clean state)
            // gallery.innerHTML = ''; 
            // Actually, let's keep the structure but just append items. 
            // But since we are moving to dynamic, we should probably clear the hardcoded ones in HTML first.
            // For now, let's just append. 
            // Wait, if we clear, we lose the "waterfall" columns if they are CSS based? 
            // No, the columns are CSS. The items are children.

            // To maintain the waterfall layout, we just add items. 
            // But we should clear the hardcoded ones first to avoid duplicates if HTML still has them.
            gallery.innerHTML = '';

            images.forEach(img => {
                const item = createGalleryItem(img.src, img.alt);
                gallery.appendChild(item);
            });
        } catch (error) {
            console.error('Failed to load gallery:', error);
        }
    };

    const createGalleryItem = (src, alt) => {
        const div = document.createElement('div');
        div.className = 'item';
        div.innerHTML = `
            <img src="${src}" alt="${alt}" loading="lazy">
            <button class="delete-btn" aria-label="Delete">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
            </button>
            <div class="confirm-overlay">
                <div class="confirm-text">Delete this?</div>
                <div class="confirm-actions">
                    <button class="confirm-btn btn-yes">Yes</button>
                    <button class="confirm-btn btn-no">No</button>
                </div>
            </div>
            <div class="overlay">
                <h3>${alt}</h3>
            </div>
        `;

        // Attach events
        const deleteBtn = div.querySelector('.delete-btn');
        const confirmOverlay = div.querySelector('.confirm-overlay');
        const btnYes = div.querySelector('.btn-yes');
        const btnNo = div.querySelector('.btn-no');

        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent lightbox
            confirmOverlay.classList.add('active');
        });

        btnNo.addEventListener('click', (e) => {
            e.stopPropagation();
            confirmOverlay.classList.remove('active');
        });

        btnYes.addEventListener('click', async (e) => {
            e.stopPropagation();

            // Animate first for immediate feedback
            div.classList.add('deleting');
            confirmOverlay.classList.remove('active'); // Hide overlay so we see the image implode

            // Extract filename from src
            const filename = src.split('/').pop();

            try {
                const response = await fetch(`/api/images/${filename}`, { method: 'DELETE' });
                if (response.ok) {
                    // Wait for animation to finish then remove
                    setTimeout(() => {
                        div.remove();
                    }, 600); // Match animation duration
                } else {
                    console.error('Failed to delete');
                    div.classList.remove('deleting'); // Revert if failed
                    alert('Failed to delete image.');
                }
            } catch (err) {
                console.error(err);
                div.classList.remove('deleting');
                alert('Error deleting image.');
            }
        });

        return div;
    };

    // Load on start
    loadGallery();

    // --- Upload Modal Logic ---
    const fabAdd = document.getElementById('fab-add');
    const uploadModal = document.getElementById('upload-modal');
    const closeModal = document.getElementById('close-modal');
    const modalBackdrop = document.getElementById('modal-backdrop');
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const uploadPlaceholder = document.getElementById('upload-placeholder');
    const imagePreview = document.getElementById('image-preview');
    const removeImgBtn = document.getElementById('remove-img-btn');
    const submitUpload = document.getElementById('submit-upload');
    const altInput = document.getElementById('alt-text');

    // Open/Close Modal
    const toggleModal = (show) => {
        if (show) {
            uploadModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        } else {
            uploadModal.classList.remove('active');
            document.body.style.overflow = '';
            resetForm();
        }
    };

    fabAdd.addEventListener('click', () => toggleModal(true));
    closeModal.addEventListener('click', () => toggleModal(false));
    modalBackdrop.addEventListener('click', () => toggleModal(false));

    // File Handling
    let selectedFile = null;

    const handleFile = (file) => {
        if (file && file.type.startsWith('image/')) {
            selectedFile = file;
            const reader = new FileReader();
            reader.onload = (e) => {
                imagePreview.src = e.target.result;
                imagePreview.classList.remove('hidden');
                removeImgBtn.classList.remove('hidden');
                uploadPlaceholder.classList.add('hidden');
                checkFormValidity();
            };
            reader.readAsDataURL(file);
        }
    };

    // Drag & Drop
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        handleFile(file);
    });

    // Click to Upload
    dropZone.addEventListener('click', (e) => {
        if (e.target !== removeImgBtn) {
            fileInput.click();
        }
    });

    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        handleFile(file);
    });

    // Remove Image
    removeImgBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent triggering file input
        resetImage();
    });

    const resetImage = () => {
        selectedFile = null;
        fileInput.value = '';
        imagePreview.src = '';
        imagePreview.classList.add('hidden');
        removeImgBtn.classList.add('hidden');
        uploadPlaceholder.classList.remove('hidden');
        checkFormValidity();
    };

    const resetForm = () => {
        resetImage();
        altInput.value = '';
        checkFormValidity();
    };

    // Form Validation
    const checkFormValidity = () => {
        const hasImage = !!selectedFile;
        const hasAlt = altInput.value.trim().length > 0;

        if (hasImage && hasAlt) {
            submitUpload.removeAttribute('disabled');
        } else {
            submitUpload.setAttribute('disabled', 'true');
        }
    };

    altInput.addEventListener('input', checkFormValidity);

    // Submit (Add to Gallery)
    submitUpload.addEventListener('click', async () => {
        if (!selectedFile) return;

        const formData = new FormData();
        formData.append('image', selectedFile);
        formData.append('altText', altInput.value.trim());

        // Disable button during upload
        submitUpload.setAttribute('disabled', 'true');
        submitUpload.innerHTML = '<span>Uploading...</span>';

        try {
            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                const newItemData = await response.json();

                // Add to gallery
                const newItem = createGalleryItem(newItemData.src, newItemData.alt);

                // Prepend to gallery
                gallery.insertBefore(newItem, gallery.firstChild);

                // Close modal
                toggleModal(false);
            } else {
                alert('Upload failed. Please try again.');
            }
        } catch (error) {
            console.error('Error uploading:', error);
            alert('An error occurred.');
        } finally {
            submitUpload.innerHTML = '<span>Add to Gallery</span>';
            checkFormValidity(); // Re-enable if form is still valid (though we close modal usually)
        }
    });

    // Keyboard Support
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (uploadModal.classList.contains('active')) {
                toggleModal(false);
            } else if (lightbox.classList.contains('active')) {
                closeLightbox();
            }
        }
    });
});

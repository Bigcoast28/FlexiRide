// ===== FLEXIRIDE - MAIN JAVASCRIPT =====

// Configuration
const CONFIG = {
  whatsappNumber: '+2250701234567', // Numéro WhatsApp à configurer
  currency: 'FCFA',
  companyName: 'FlexiRide',
  animations: {
    duration: 300,
    easing: 'ease-in-out'
  }
};


// ===== CART MANAGEMENT =====
class CartManager {
  constructor() {
    this.items = JSON.parse(localStorage.getItem('cart')) || [];
    this.init();
  }

  init() {
    this.updateCartUI();
    this.bindEvents();
  }

  bindEvents() {
    // Événements pour les boutons d'ajout au panier
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('add-to-cart')) {
        e.preventDefault();
        const productCard = e.target.closest('.product-card');
        if (productCard) {
          this.addToCart(productCard);
        }
      }
    });

    // Événements pour les boutons de suppression
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('remove-from-cart')) {
        const productId = e.target.dataset.productId;
        this.removeFromCart(productId);
      }
    });

    // Événements pour les boutons de quantité
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('quantity-btn')) {
        const productId = e.target.dataset.productId;
        const action = e.target.dataset.action;
        this.updateQuantity(productId, action);
      }
    });
  }

  addToCart(productCard) {
    const product = this.extractProductData(productCard);
    const existingItem = this.items.find(item => item.id === product.id);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      this.items.push({ ...product, quantity: 1 });
    }

    this.saveCart();
    this.updateCartUI();
    this.showToast('Produit ajouté au panier !', 'success');
    this.animateButton(productCard.querySelector('.add-to-cart'));
  }

  extractProductData(productCard) {
    return {
      id: productCard.dataset.productId,
      name: productCard.querySelector('.product-name').textContent,
      price: parseInt(productCard.querySelector('.product-price').textContent.replace(/\D/g, '')),
      image: productCard.querySelector('.product-image').src,
      features: Array.from(productCard.querySelectorAll('.product-features li')).map(li => li.textContent.trim())
    };
  }

  removeFromCart(productId) {
    this.items = this.items.filter(item => item.id !== productId);
    this.saveCart();
    this.updateCartUI();
    this.showToast('Produit supprimé du panier', 'info');
  }

  updateQuantity(productId, action) {
    const item = this.items.find(item => item.id === productId);
    if (item) {
      if (action === 'increase') {
        item.quantity += 1;
      } else if (action === 'decrease' && item.quantity > 1) {
        item.quantity -= 1;
      }
      this.saveCart();
      this.updateCartUI();
    }
  }

  saveCart() {
    localStorage.setItem('cart', JSON.stringify(this.items));
  }

  updateCartUI() {
    const cartCount = document.querySelector('.cart-count');
    const cartTotal = document.querySelector('.cart-total');
    const cartItems = document.querySelector('.cart-items');

    if (cartCount) {
      const totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
      cartCount.textContent = totalItems;
      cartCount.style.display = totalItems > 0 ? 'inline' : 'none';
    }

    if (cartTotal) {
      const total = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      cartTotal.textContent = `${total.toLocaleString()} ${CONFIG.currency}`;
    }

    if (cartItems) {
      this.renderCartItems(cartItems);
    }
  }

  renderCartItems(container) {
    if (this.items.length === 0) {
      container.innerHTML = `
        <div class="text-center py-5">
          <i class="bi bi-cart-x display-4 text-muted"></i>
          <p class="text-muted mt-3">Votre panier est vide</p>
          <a href="produits.html" class="btn btn-primary">Voir nos produits</a>
        </div>
      `;
      return;
    }

    container.innerHTML = this.items.map(item => `
      <div class="cart-item" data-product-id="${item.id}">
        <div class="row align-items-center">
          <div class="col-md-2">
            <img src="${item.image}" alt="${item.name}" class="img-fluid rounded">
          </div>
          <div class="col-md-4">
            <h6 class="mb-1">${item.name}</h6>
            <small class="text-muted">${item.features.slice(0, 2).join(', ')}</small>
          </div>
          <div class="col-md-2">
            <div class="input-group input-group-sm">
              <button class="btn btn-outline-secondary quantity-btn" data-product-id="${item.id}" data-action="decrease">-</button>
              <input type="number" class="form-control text-center" value="${item.quantity}" readonly>
              <button class="btn btn-outline-secondary quantity-btn" data-product-id="${item.id}" data-action="increase">+</button>
            </div>
          </div>
          <div class="col-md-2">
            <span class="fw-bold">${(item.price * item.quantity).toLocaleString()} ${CONFIG.currency}</span>
          </div>
          <div class="col-md-2">
            <button class="btn btn-outline-danger btn-sm remove-from-cart" data-product-id="${item.id}">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }

  getCartTotal() {
    return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }

  clearCart() {
    this.items = [];
    this.saveCart();
    this.updateCartUI();
  }
}

// ===== WHATSAPP INTEGRATION =====
class WhatsAppManager {
  constructor() {
    this.baseUrl = `https://wa.me/${CONFIG.whatsappNumber.replace(/\D/g, '')}`;
  }

  sendOrder(cartItems, customerInfo = {}) {
    const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    let message = `🚗 *Commande FlexiRide*\n\n`;
    message += `Bonjour, je souhaite commander les véhicules suivants :\n\n`;
    
    cartItems.forEach((item, index) => {
      message += `${index + 1}. *${item.name}*\n`;
      message += `   Quantité: ${item.quantity}\n`;
      message += `   Prix unitaire: ${item.price.toLocaleString()} ${CONFIG.currency}\n`;
      message += `   Sous-total: ${(item.price * item.quantity).toLocaleString()} ${CONFIG.currency}\n\n`;
    });
    
    message += `💰 *Total: ${total.toLocaleString()} ${CONFIG.currency}*\n\n`;
    
    if (customerInfo.name) {
      message += `👤 Nom: ${customerInfo.name}\n`;
    }
    if (customerInfo.phone) {
      message += `📞 Téléphone: ${customerInfo.phone}\n`;
    }
    if (customerInfo.email) {
      message += `📧 Email: ${customerInfo.email}\n`;
    }
    
    message += `\nMerci de me contacter pour finaliser la commande.`;
    
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `${this.baseUrl}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
  }

  sendProductInquiry(product) {
    let message = `🚗 *Demande d'information - ${product.name}*\n\n`;
    message += `Bonjour, je suis intéressé(e) par ce véhicule :\n\n`;
    message += `*${product.name}*\n`;
    message += `Prix: ${product.price.toLocaleString()} ${CONFIG.currency}\n\n`;
    message += `Pouvez-vous me donner plus d'informations ?\n`;
    message += `Merci !`;
    
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `${this.baseUrl}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
  }
}

// ===== ANIMATION UTILITIES =====
class AnimationManager {
  static animateButton(button) {
    button.style.transform = 'scale(0.95)';
    setTimeout(() => {
      button.style.transform = 'scale(1)';
    }, 150);
  }

  static fadeIn(element, delay = 0) {
    setTimeout(() => {
      element.style.opacity = '0';
      element.style.transform = 'translateY(20px)';
      element.style.transition = 'all 0.6s ease-out';
      
      setTimeout(() => {
        element.style.opacity = '1';
        element.style.transform = 'translateY(0)';
      }, 50);
    }, delay);
  }

  static slideIn(element, direction = 'left', delay = 0) {
    setTimeout(() => {
      const translateX = direction === 'left' ? '-50px' : '50px';
      element.style.opacity = '0';
      element.style.transform = `translateX(${translateX})`;
      element.style.transition = 'all 0.6s ease-out';
      
      setTimeout(() => {
        element.style.opacity = '1';
        element.style.transform = 'translateX(0)';
      }, 50);
    }, delay);
  }
}

// ===== TOAST NOTIFICATIONS =====
class ToastManager {
  static show(message, type = 'info', duration = 3000) {
    const toastContainer = this.getOrCreateContainer();
    const toast = this.createToast(message, type);
    
    toastContainer.appendChild(toast);
    
    // Animation d'entrée
    setTimeout(() => {
      toast.classList.add('show');
    }, 100);
    
    // Suppression automatique
    setTimeout(() => {
      this.removeToast(toast);
    }, duration);
  }

  static getOrCreateContainer() {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    return container;
  }

  static createToast(message, type) {
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-bg-${type} border-0`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    toast.setAttribute('aria-atomic', 'true');
    
    const icon = this.getIcon(type);
    
    toast.innerHTML = `
      <div class="d-flex">
        <div class="toast-body">
          <i class="bi ${icon} me-2"></i>${message}
        </div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>
    `;
    
    return toast;
  }

  static getIcon(type) {
    const icons = {
      success: 'bi-check-circle-fill',
      error: 'bi-exclamation-triangle-fill',
      warning: 'bi-exclamation-circle-fill',
      info: 'bi-info-circle-fill'
    };
    return icons[type] || icons.info;
  }

  static removeToast(toast) {
    toast.classList.remove('show');
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }
}

// ===== FORM VALIDATION =====
class FormValidator {
  static validateContactForm(form) {
    const name = form.querySelector('#name');
    const email = form.querySelector('#email');
    const phone = form.querySelector('#phone');
    const message = form.querySelector('#message');
    
    let isValid = true;
    
    // Validation du nom
    if (!name.value.trim()) {
      this.showFieldError(name, 'Le nom est requis');
      isValid = false;
    } else {
      this.clearFieldError(name);
    }
    
    // Validation de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.value.trim()) {
      this.showFieldError(email, 'L\'email est requis');
      isValid = false;
    } else if (!emailRegex.test(email.value)) {
      this.showFieldError(email, 'Format d\'email invalide');
      isValid = false;
    } else {
      this.clearFieldError(email);
    }
    
    // Validation du téléphone
    const phoneRegex = /^[\+]?[0-9\s\-\(\)]{8,}$/;
    if (!phone.value.trim()) {
      this.showFieldError(phone, 'Le téléphone est requis');
      isValid = false;
    } else if (!phoneRegex.test(phone.value)) {
      this.showFieldError(phone, 'Format de téléphone invalide');
      isValid = false;
    } else {
      this.clearFieldError(phone);
    }
    
    // Validation du message
    if (!message.value.trim()) {
      this.showFieldError(message, 'Le message est requis');
      isValid = false;
    } else {
      this.clearFieldError(message);
    }
    
    return isValid;
  }

  static showFieldError(field, message) {
    this.clearFieldError(field);
    field.classList.add('is-invalid');
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'invalid-feedback';
    errorDiv.textContent = message;
    
    field.parentNode.appendChild(errorDiv);
  }

  static clearFieldError(field) {
    field.classList.remove('is-invalid');
    const errorDiv = field.parentNode.querySelector('.invalid-feedback');
    if (errorDiv) {
      errorDiv.remove();
    }
  }
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
  // Initialiser les gestionnaires
  const cartManager = new CartManager();
  const whatsappManager = new WhatsAppManager();
  
  // Rendre les gestionnaires disponibles globalement
  window.flexiRide = {
    cart: cartManager,
    whatsapp: whatsappManager,
    toast: ToastManager,
    animation: AnimationManager,
    validator: FormValidator
  };
  
  // Gestion des formulaires de contact
  const contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      
      if (FormValidator.validateContactForm(this)) {
        // Simuler l'envoi du formulaire
        ToastManager.show('Message envoyé avec succès !', 'success');
        this.reset();
      }
    });
  }
  
  // Gestion des commandes WhatsApp
  const orderButtons = document.querySelectorAll('.order-whatsapp');
  orderButtons.forEach(button => {
    button.addEventListener('click', function(e) {
      e.preventDefault();
      
      if (cartManager.items.length === 0) {
        ToastManager.show('Votre panier est vide', 'warning');
        return;
      }
      
      whatsappManager.sendOrder(cartManager.items);
    });
  });
  
  // Gestion des demandes de produits WhatsApp
  const productInquiryButtons = document.querySelectorAll('.product-inquiry');
  productInquiryButtons.forEach(button => {
    button.addEventListener('click', function(e) {
      e.preventDefault();
      
      const productCard = this.closest('.product-card');
      const product = cartManager.extractProductData(productCard);
      
      whatsappManager.sendProductInquiry(product);
    });
  });
  
  // Animations au scroll
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-fade-in-up');
      }
    });
  }, observerOptions);
  
  // Observer les cartes et sections
  document.querySelectorAll('.card, .section').forEach(el => {
    observer.observe(el);
  });
  
  // Gestion du menu mobile
  const navbarToggler = document.querySelector('.navbar-toggler');
  const navbarCollapse = document.querySelector('.navbar-collapse');
  
  if (navbarToggler && navbarCollapse) {
    navbarToggler.addEventListener('click', function() {
      navbarCollapse.classList.toggle('show');
    });
    
    // Fermer le menu lors du clic sur un lien
    document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
      link.addEventListener('click', function() {
        navbarCollapse.classList.remove('show');
      });
    });
  }
  
  // Gestion du bouton "Retour en haut"
  const backToTopBtn = document.createElement('button');
  backToTopBtn.innerHTML = '<i class="bi bi-arrow-up"></i>';
  backToTopBtn.className = 'btn btn-primary position-fixed bottom-0 end-0 m-4 rounded-circle';
  backToTopBtn.style.display = 'none';
  backToTopBtn.style.zIndex = '1000';
  backToTopBtn.setAttribute('aria-label', 'Retour en haut');
  
  document.body.appendChild(backToTopBtn);
  
  window.addEventListener('scroll', function() {
    if (window.pageYOffset > 300) {
      backToTopBtn.style.display = 'block';
    } else {
      backToTopBtn.style.display = 'none';
    }
  });
  
  backToTopBtn.addEventListener('click', function() {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
  
  console.log('🚗 FlexiRide initialisé avec succès !');
});

// ===== UTILITAIRES GLOBAUX =====
window.showToast = ToastManager.show;
window.animateButton = AnimationManager.animateButton;

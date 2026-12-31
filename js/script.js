$(function () {
  'use strict';

  const pages = {
    home: 'home.html',
    about: 'about.html',
    brands: 'brands.html',
    performance: 'performance.html',
    'explore-cars': 'explore-cars.html',
    warranty: 'warranty.html',
    finance: 'finance.html',
    gallery: 'gallery.html',
    contact: 'contact.html'
  };
  const $window = $(window);
  const $mainContent = $('#main-content');
  const $nav = $('#mainNav');
  let pageRequest = null;
  let navigationId = 0;
  let currentPage = null;
  let allCars = [];
  let carsLoaded = false;
  let carsLoadError = false;
  let activeBrand = 'All';
  let activeCategory = null;

  // Keep the visitor counter and shared header behavior alive across page changes.
  let visits = parseInt(localStorage.getItem('carrioDemoVisits') || '0', 10);
  if (!sessionStorage.getItem('carrioVisitSession')) {
    visits += 1;
    localStorage.setItem('carrioDemoVisits', visits);
    sessionStorage.setItem('carrioVisitSession', 'counted');
  }
  const $visitor = $('#visitorCount');
  $({ count: 0 }).animate({ count: visits }, {
    duration: 700,
    easing: 'swing',
    step: function () { $visitor.text(Math.floor(this.count).toLocaleString()); }
  });

  function updateNav() {
    $nav.toggleClass('scrolled', $window.scrollTop() > 40);
  }
  updateNav();
  $window.on('scroll', updateNav);

  const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: 0.12 });

  const countersStarted = new WeakSet();
  const counterObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && !countersStarted.has(entry.target)) {
        countersStarted.add(entry.target);
        const target = Number(entry.target.dataset.target);
        $({ n: 0 }).animate({ n: target }, {
          duration: 1600,
          step: function () { entry.target.textContent = Math.ceil(this.n); }
        });
      }
    });
  }, { threshold: 0.5 });

  const brands = [
    ['BMW', 'assets/images/brands/bmw.svg', 'Sheer driving pleasure through iconic performance and precision.'],
    ['Audi', 'assets/images/brands/audi.svg', 'Progressive luxury, technology and quattro confidence.'],
    ['Hyundai', 'assets/images/brands/hyundai.svg', 'Modern design, advanced mobility and everyday reliability.'],
    ['Jeep', 'assets/images/brands/jeep.svg', 'Legendary freedom and capability for every terrain.'],
    ['Suzuki', 'assets/images/brands/suzuki.svg', 'Compact efficiency with trusted Japanese engineering.'],
    ['Kia', 'assets/images/brands/kia.svg', 'Bold styling, smart technology and innovative value.'],
    ['MG', 'assets/images/brands/mg.svg', 'Dynamic British heritage reimagined for modern roads.']
  ];

  const categories = [
    ['Luxury Cars', 'assets/images/cars/bmw.jpg', 'Refined comfort and exceptional craftsmanship.', 'Luxury'],
    ['Sports Cars', 'assets/images/cars/mg.jpg', 'Thrilling acceleration and unmistakable design.', 'Sports'],
    ['SUVs', 'assets/images/cars/jeep.jpg', 'Commanding presence for every journey.', 'SUV'],
    ['Sedans', 'assets/images/cars/audi.jpg', 'Elegant proportions with everyday versatility.', 'Sedan'],
    ['Hatchbacks', 'assets/images/cars/suzuki.jpg', 'Compact agility with intelligent packaging.', 'Hatchback'],
    ['Electric Vehicles', 'assets/images/cars/kia.jpg', 'Quiet, efficient performance for tomorrow.', 'Electric'],
    ['Family Cars', 'assets/images/cars/hyundai.jpg', 'Space, safety and comfort for every passenger.', 'Family']
  ];

  const brandVisuals = {
    BMW: 'assets/images/cars/bmw.jpg',
    Audi: 'assets/images/cars/audi.jpg',
    Hyundai: 'assets/images/cars/hyundai.jpg',
    Jeep: 'assets/images/cars/jeep.jpg',
    Suzuki: 'assets/images/cars/suzuki.jpg',
    Kia: 'assets/images/cars/kia.jpg',
    MG: 'assets/images/cars/mg.jpg'
  };

  const warranties = [
    ['BMW', 'assets/images/brands/bmw.svg', '3 years', 'Selected new-vehicle coverage', 'Mileage limits and exclusions may apply'],
    ['Audi', 'assets/images/brands/audi.svg', '3 years', 'Mechanical and electrical sample plan', 'Terms vary by model and registration'],
    ['Hyundai', 'assets/images/brands/hyundai.svg', '5 years', 'Powertrain and roadside assistance demo', 'Commercial use may be excluded'],
    ['Jeep', 'assets/images/brands/jeep.svg', '3 years', 'Limited sample bumper-to-bumper cover', 'Off-road misuse may void coverage'],
    ['Suzuki', 'assets/images/brands/suzuki.svg', '3 years', 'Sample manufacturer-backed warranty', 'Maintenance schedule must be followed'],
    ['Kia', 'assets/images/brands/kia.svg', '5 years', 'Extended powertrain demo coverage', 'Wear items are generally excluded'],
    ['MG', 'assets/images/brands/mg.svg', '4 years', 'Mechanical and roadside demo plan', 'Regional terms can differ']
  ];

  const financePlans = [
    ['BMW', 'BMW 3 Series', 'PKR 1,500,000', '60 months', '9.5% sample markup'],
    ['Audi', 'Audi A4', 'PKR 1,800,000', '48 months', '10.5% sample markup'],
    ['Hyundai', 'Hyundai Tucson', 'PKR 1,300,000', '60 months', '11.0% sample markup'],
    ['Jeep', 'Jeep Compass', 'PKR 1,400,000', '48 months', '10.0% sample markup'],
    ['Suzuki', 'Suzuki Swift', 'PKR 550,000', '36 months', '12.0% sample markup'],
    ['Kia', 'Kia Sportage', 'PKR 1,600,000', '60 months', '10.5% sample markup'],
    ['MG', 'MG HS', 'PKR 1,350,000', '48 months', '11.5% sample markup']
  ];

  const gallery = [
    ['Luxury sedan', 'assets/images/cars/bmw.jpg'],
    ['Sports coupe', 'assets/images/cars/mg.jpg'],
    ['Premium showroom', 'assets/images/cars/audi.jpg'],
    ['Luxury interior', 'assets/images/cars/audi.jpg'],
    ['Performance detail', 'assets/images/cars/jeep.jpg'],
    ['Modern SUV', 'assets/images/cars/kia.jpg']
  ];

  const advantages = [
    ['bi-gem', 'Premium Car Collection', 'Hand-selected vehicles across the most admired automotive brands.'],
    ['bi-award', 'Trusted Dealership', 'Transparent guidance and a polished ownership experience.'],
    ['bi-headset', 'Excellent Customer Service', 'Responsive support at every stage of your journey.'],
    ['bi-person-badge', 'Professional Staff', 'Automotive specialists committed to informed decisions.'],
    ['bi-cash-stack', 'Hassle-Free Financing', 'Flexible sample plans tailored to individual budgets.'],
    ['bi-tools', 'Reliable After-Sales Support', 'Dedicated care to keep every journey rewarding.']
  ];

  const testimonials = [
    ['https://i.pravatar.cc/160?img=12', 'Ahmed Raza', 'Excellent attention to detail. The team made selecting my BMW simple and genuinely enjoyable.'],
    ['https://i.pravatar.cc/160?img=47', 'Sara Khan', 'The showroom experience was premium, transparent and efficient. I felt supported throughout.'],
    ['https://i.pravatar.cc/160?img=33', 'Hamza Malik', 'A fantastic range of SUVs and very knowledgeable staff. Highly recommended.'],
    ['https://i.pravatar.cc/160?img=45', 'Maha Qureshi', 'Carrio Motors made financing clear and stress-free. I am delighted with my new Kia.']
  ];

  function formatPrice(price) {
    return 'PKR ' + Number(price).toLocaleString('en-PK');
  }

  function prepareCars(cars) {
    return cars.map(function (car) {
      const preparedCar = Object.assign({}, car);
      preparedCar.image = 'assets/images/cars/models/car-' + String(car.id).padStart(3, '0') + '.jpg';
      preparedCar.fallbackImage = brandVisuals[car.brand] || brandVisuals.BMW;
      return preparedCar;
    });
  }

  function carCard(car) {
    return `<div class="col-sm-6 col-lg-4 col-xl-3 car-card-wrap"><article class="car-card"><div class="car-image-wrap" data-id="${car.id}"><img src="${car.image}" data-fallback="${car.fallbackImage}" alt="${car.brand} ${car.model}" loading="eager"><span class="year-tag">${car.year}</span></div><div class="car-body"><span class="car-brand">${car.brand}</span><h3>${car.model}</h3><div class="car-specs"><span><i class="bi bi-fuel-pump"></i>${car.fuel}</span><span><i class="bi bi-gear"></i>${car.transmission}</span><span><i class="bi bi-speedometer2"></i>${car.hp} HP</span></div><div class="car-footer"><span class="car-price">${formatPrice(car.price)}</span><div class="car-actions"><button type="button" class="view-details" data-id="${car.id}">Details</button><button type="button" class="add-purchase" data-id="${car.id}"><i class="bi bi-bag-plus"></i> Add</button></div></div></div></article></div>`;
  }

  function renderCars() {
    const $carsGrid = $('#carsGrid');
    if (!$carsGrid.length || !carsLoaded) return;

    let list = allCars.slice();
    if (activeBrand !== 'All') list = list.filter(function (car) { return car.brand === activeBrand; });
    if (activeCategory) list = list.filter(function (car) { return car.category === activeCategory; });

    const query = String($('#carSearch').val() || '').trim().toLowerCase();
    if (query) {
      list = list.filter(function (car) {
        return (car.brand + ' ' + car.model).toLowerCase().includes(query);
      });
    }

    const sort = $('#sortCars').val();
    if (sort === 'low') list.sort(function (a, b) { return a.price - b.price; });
    if (sort === 'high') list.sort(function (a, b) { return b.price - a.price; });
    if (sort === 'name') list.sort(function (a, b) { return a.model.localeCompare(b.model); });

    $carsGrid.stop(true, true).fadeOut(120, function () {
      $carsGrid.html(list.map(carCard).join('')).fadeIn(260);
      renderPurchaseBox();
      $carsGrid.find('.reveal').addClass('visible');
    });
    $('#ajaxStatus').hide();
  }

  function calculateFinance() {
    const price = Number($('#vehiclePrice').val());
    const downPayment = Number($('#downPayment').val());
    const months = Number($('#loanMonths').val());
    const rate = Number($('#interestRate').val());
    if (!Number.isFinite(price) || !Number.isFinite(downPayment) || !Number.isFinite(months) || months <= 0 || !Number.isFinite(rate)) return;

    const principal = Math.max(price - downPayment, 0);
    const monthlyRate = rate / 100 / 12;
    const payment = monthlyRate === 0
      ? principal / months
      : principal * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
    $('#monthlyEstimate').text('PKR ' + Math.max(payment, 0).toLocaleString('en-PK', { maximumFractionDigits: 0 }));
  }

  function initializePageContent() {
    $('#brandGrid').html(brands.map(function (brand) {
      return `<div class="col-md-6 col-lg-4 col-xl-3 reveal"><article class="brand-card"><div class="brand-logo-wrap"><img src="${brand[1]}" alt="${brand[0]} logo" loading="lazy"></div><div class="brand-body"><h3>${brand[0]}</h3><p>${brand[2]}</p><a class="text-link brand-explore" href="#cars" data-page="explore-cars.html" data-brand="${brand[0]}">Explore Cars <i class="bi bi-arrow-right"></i></a></div></article></div>`;
    }).join(''));

    $('#performanceGrid').html(categories.map(function (category) {
      return `<div class="col-md-6 col-lg-4 reveal"><article class="category-card"><img src="${category[1]}" alt="${category[0]}" loading="lazy"><div class="category-body"><h3>${category[0]}</h3><p>${category[2]}</p><button class="text-link category-explore" data-category="${category[3]}" type="button">Explore <i class="bi bi-arrow-right"></i></button></div></article></div>`;
    }).join(''));

    $('#warrantyGrid').html(warranties.map(function (warranty) {
      return `<div class="col-md-6 col-lg-4 reveal"><article class="warranty-card"><div class="warranty-head"><img src="${warranty[1]}" alt="${warranty[0]} logo"><h3>${warranty[0]}</h3></div><div class="warranty-duration">${warranty[2]}</div><p>${warranty[3]}</p><ul><li>${warranty[4]}</li><li>Demo information only — not an official offer</li></ul><button class="text-link border-0 bg-transparent" type="button">Learn More <i class="bi bi-arrow-right"></i></button></article></div>`;
    }).join(''));

    $('#financeGrid').html(financePlans.map(function (plan) {
      return `<div class="col-md-6 col-lg-4 reveal"><article class="finance-card"><h3>${plan[0]} <small>${plan[1]}</small></h3><div class="finance-price">${plan[2]} down</div><dl><dt>Duration</dt><dd>${plan[3]}</dd><dt>Interest</dt><dd>${plan[4]}</dd></dl><button class="text-link border-0 bg-transparent apply-now" type="button">Apply Now <i class="bi bi-arrow-right"></i></button></article></div>`;
    }).join(''));

    $('#galleryGrid').html(gallery.map(function (item) {
      return `<div class="gallery-item reveal" data-image="${item[1]}" tabindex="0"><img src="${item[1]}" alt="${item[0]}" loading="lazy"><span>${item[0]}</span></div>`;
    }).join(''));

    $('#whyGrid').html(advantages.map(function (item) {
      return `<div class="col-md-6 col-lg-4 reveal"><article class="why-card"><i class="bi ${item[0]}"></i><h3>${item[1]}</h3><p>${item[2]}</p></article></div>`;
    }).join(''));

    $('#testimonialInner').html(testimonials.map(function (item, index) {
      return `<div class="carousel-item ${index === 0 ? 'active' : ''}"><article class="testimonial-card"><img src="${item[0]}" alt="${item[1]}"><div class="stars">★★★★★</div><h3>${item[1]}</h3><p>“${item[2]}”</p></article></div>`;
    }).join(''));

    document.querySelectorAll('.reveal').forEach(function (element) { revealObserver.observe(element); });
    document.querySelectorAll('.counter').forEach(function (element) { counterObserver.observe(element); });

    const carousel = document.getElementById('testimonialCarousel');
    if (carousel) bootstrap.Carousel.getOrCreateInstance(carousel).cycle();

    if ($('#financeGrid').length) calculateFinance();
    if ($('#carsGrid').length) {
      $('.filter-btn').removeClass('active').filter(function () {
        return $(this).data('brand') === activeBrand;
      }).addClass('active');
      if (!carsLoaded) {
        if (carsLoadError) {
          $('#ajaxStatus').html('<i class="bi bi-exclamation-triangle text-warning"></i><span>Unable to load local inventory. Open this project through VS Code Live Server, not file://.</span>').addClass('text-warning').show();
        } else {
          $('#ajaxStatus').show();
        }
      }
      renderCars();
    }
  }

  let purchaseCars = [];
  try {
    purchaseCars = JSON.parse(localStorage.getItem('carrioPurchaseBox') || '[]');
  } catch (error) {
    console.error('Unable to read the saved purchase selection.', error);
    purchaseCars = [];
  }

  function renderPurchaseBox() {
    const ids = new Set(purchaseCars.map(function (car) { return car.id; }));
    $('.add-purchase').removeClass('added').html('<i class="bi bi-bag-plus"></i> Add');
    $('.add-purchase').each(function () {
      if (ids.has(Number($(this).data('id')))) $(this).addClass('added').html('<i class="bi bi-check-lg"></i> Added');
    });

    $('#purchaseCount').text(purchaseCars.length);
    $('#purchaseTotalCars').text(purchaseCars.length);
    $('#purchaseTotal').text(formatPrice(purchaseCars.reduce(function (total, car) {
      return total + Number(car.price);
    }, 0)));

    if (!purchaseCars.length) {
      $('#purchaseItems').html('<div class="purchase-empty"><i class="bi bi-bag"></i><b>No vehicles selected</b><p>Add a car to build your purchase selection.</p></div>');
    } else {
      $('#purchaseItems').html(purchaseCars.map(function (car) {
        return `<article class="purchase-item"><img src="${car.image}" alt="${car.brand} ${car.model}"><div><h4>${car.brand} ${car.model}</h4><span>${formatPrice(car.price)}</span></div><button class="purchase-remove" type="button" data-id="${car.id}" aria-label="Remove ${car.model}"><i class="bi bi-x-lg"></i></button></article>`;
      }).join(''));
    }
  }

  function updateTicker() {
    const now = new Date();
    $('#tickerDate').text(now.toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' }));
    $('#tickerTime').text(now.toLocaleTimeString());
  }
  updateTicker();
  setInterval(updateTicker, 1000);
  $('#year').text(new Date().getFullYear());

  function requestLocation() {
    if (!navigator.geolocation) {
      $('#tickerLocation').text('Location unavailable');
      $('#heroLocationButton span').text('Location unavailable');
      return;
    }
    $('#tickerLocation').text('Requesting location permission…');
    $('#heroLocationButton span').text('Allow Location');
    navigator.geolocation.getCurrentPosition(function () {
      $('#tickerLocation').text('Visitor location: access permitted');
      $('#heroLocationButton').html('<i class="bi bi-check-lg"></i><span>Location Shared</span>').prop('disabled', true);
    }, function (error) {
      const message = error.code === 1 ? 'Location permission denied' : 'Location unavailable';
      $('#tickerLocation').text(message);
      $('#heroLocationButton span').text(message);
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  }

  function setActiveNavigation(page) {
    $('.navbar-nav .nav-link').removeClass('active').removeAttr('aria-current')
      .filter('[data-page="' + page + '"]').addClass('active').attr('aria-current', 'page');
  }

  function closeMobileNavigation() {
    const navMenu = document.getElementById('navMenu');
    if (navMenu && navMenu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(navMenu).hide();
  }

  function closeSharedOverlays() {
    $('.modal.show').each(function () {
      const modal = bootstrap.Modal.getInstance(this);
      if (modal) modal.hide();
    });
    const purchaseBox = document.getElementById('purchaseBox');
    if (purchaseBox && purchaseBox.classList.contains('show')) {
      const offcanvas = bootstrap.Offcanvas.getInstance(purchaseBox);
      if (offcanvas) offcanvas.hide();
    }
  }

  function pageNameFromHash() {
    const name = window.location.hash.replace(/^#\/?/, '').split('?')[0].replace(/\.html$/, '');
    return Object.prototype.hasOwnProperty.call(pages, name) ? name : null;
  }

  function loadPage(requestedPage, options) {
    options = options || {};
    const pageName = requestedPage.replace(/\.html$/, '');
    if (!Object.prototype.hasOwnProperty.call(pages, pageName)) return;
    const page = pages[pageName];
    const previousBrand = activeBrand;
    const previousCategory = activeCategory;

    if (pageName === 'explore-cars') {
      activeBrand = options.brand || 'All';
      activeCategory = options.category || null;
    }
    if (currentPage === page && !options.force && !options.popstate && !options.initial) {
      if (pageName === 'explore-cars' && (previousBrand !== activeBrand || previousCategory !== activeCategory)) {
        initializePageContent();
        history.pushState({ page: page, brand: activeBrand, category: activeCategory }, '', '#' + pageName);
      }
      return;
    }

    closeSharedOverlays();
    const requestId = ++navigationId;
    if (pageRequest) pageRequest.abort();
    $mainContent.attr('aria-busy', 'true').stop(true, true).fadeOut(140, function () {
      if (requestId !== navigationId) return;
      $mainContent.html('<div class="page-loading" role="status"><span class="spinner-border" aria-hidden="true"></span><span>Loading Carrio Motors...</span></div>').show();

      pageRequest = $.ajax({
        url: page,
        type: 'GET',
        dataType: 'html',
        success: function (response) {
          if (requestId !== navigationId) return;
          $mainContent.html(response);
          $mainContent.attr('aria-busy', 'false');
          currentPage = page;
          initializePageContent();
          setActiveNavigation(page);
          closeMobileNavigation();

          const state = { page: page, brand: activeBrand, category: activeCategory };
          if (options.initial) {
            history.replaceState(state, '', '#' + pageName);
          } else if (!options.popstate) {
            history.pushState(state, '', '#' + pageName);
          }

          $mainContent.hide().fadeIn(220);
          window.scrollTo(0, 0);
        },
        error: function (xhr, status) {
          if (requestId !== navigationId || status === 'abort') return;
          $mainContent.html('<div class="container section-space"><h3>Unable to load page. Please try again.</h3></div>')
            .attr('aria-busy', 'false').hide().fadeIn(220);
        }
      });
    });
  }

  // Delegation keeps navigation and controls working after each AJAX page replacement.
  $(document).on('click', '[data-page]', function (event) {
    event.preventDefault();
    const brand = $(this).data('brand');
    loadPage($(this).data('page'), { brand: brand || null });
  });

  $(document).on('click', '[data-footer-brand]', function (event) {
    event.preventDefault();
    loadPage('explore-cars.html', { brand: $(this).data('footer-brand') });
  });

  $(document).on('click', '.category-explore', function () {
    loadPage('explore-cars.html', { category: $(this).data('category') });
  });

  $(document).on('click', '.filter-btn', function () {
    activeBrand = $(this).data('brand');
    activeCategory = null;
    $('.filter-btn').removeClass('active');
    $(this).addClass('active');
    renderCars();
  });

  $(document).on('input', '#carSearch', renderCars);
  $(document).on('change', '#sortCars', renderCars);

  $(document).on('click', '.view-details, .car-image-wrap', function () {
    const car = allCars.find(function (item) { return item.id === Number($(this).data('id')); }.bind(this));
    if (!car) return;
    $('#modalImage').attr({ src: car.image, alt: car.brand + ' ' + car.model }).data('fallback', car.fallbackImage);
    $('#modalBrand').text(car.brand);
    $('#modalModel').text(car.model);
    $('#modalPrice').text(formatPrice(car.price));
    $('#modalSpecs').html(`<div><small>Model Year</small><strong>${car.year}</strong></div><div><small>Engine</small><strong>${car.engine}</strong></div><div><small>Horsepower</small><strong>${car.hp} HP</strong></div><div><small>Fuel Type</small><strong>${car.fuel}</strong></div><div><small>Transmission</small><strong>${car.transmission}</strong></div><div><small>Mileage</small><strong>${car.mileage}</strong></div>`);
    $('#modalColors').text(car.colors.join(', '));
    $('#modalFeatures').text(car.features.join(', '));
    $('#modalDealer').text(car.dealer);
    $('#modalWarranty').text(car.warranty);
    bootstrap.Modal.getOrCreateInstance(document.getElementById('carModal')).show();
  });

  $(document).on('click keydown', '.gallery-item', function (event) {
    if (event.type === 'keydown' && event.key !== 'Enter') return;
    $('#galleryModalImage').attr('src', $(this).data('image'));
    bootstrap.Modal.getOrCreateInstance(document.getElementById('imageModal')).show();
  });

  $(document).on('click', '#calculateFinance', calculateFinance);
  $(document).on('click', '.apply-now', function () {
    const calculator = document.querySelector('.finance-calculator');
    if (!calculator) return;
    $('html, body').animate({ scrollTop: $(calculator).offset().top - 90 }, 650);
    $('#vehiclePrice').trigger('focus');
  });

  $(document).on('submit', '#contactForm', function (event) {
    event.preventDefault();
    const form = this;
    let valid = true;
    $(form).find('[required]').each(function () {
      const value = $(this).val().trim();
      const emailInvalid = $(this).attr('type') === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      $(this).toggleClass('is-invalid', !value || emailInvalid);
      if (!value || emailInvalid) valid = false;
    });
    if (!valid) {
      $('#formStatus').text('Please complete all fields with valid information.').fadeIn();
      return;
    }
    $('#formStatus').text('Thank you! Your demo message was validated successfully.').fadeIn();
    form.reset();
  });

  $(document).on('click', '#heroLocationButton', requestLocation);

  $(document).on('error', '.car-card img, .modal-car-image, .gallery-item img, .category-card img', function () {
    const fallback = $(this).data('fallback') || 'assets/images/cars/bmw.jpg';
    if (this.src && !this.src.endsWith(fallback)) this.src = fallback;
  });

  $(document).on('click', '.add-purchase', function () {
    const carId = Number($(this).data('id'));
    const car = allCars.find(function (item) { return item.id === carId; });
    if (!car) return;
    if (!purchaseCars.some(function (item) { return item.id === car.id; })) {
      purchaseCars.push(car);
      localStorage.setItem('carrioPurchaseBox', JSON.stringify(purchaseCars));
      renderPurchaseBox();
    }
  });

  $(document).on('click', '.purchase-remove', function () {
    const carId = Number($(this).data('id'));
    purchaseCars = purchaseCars.filter(function (car) { return car.id !== carId; });
    localStorage.setItem('carrioPurchaseBox', JSON.stringify(purchaseCars));
    renderPurchaseBox();
  });

  $(document).on('click', '#purchaseSubmit', function () {
    const $button = $(this);
    if (!purchaseCars.length) {
      $button.html('Select a vehicle first').addClass('disabled');
      setTimeout(function () {
        $button.html('Request Purchase <i class="bi bi-arrow-right"></i>').removeClass('disabled');
      }, 1800);
      return;
    }
    $button.html('<i class="bi bi-check-circle"></i> Demo request recorded').prop('disabled', true);
    setTimeout(function () {
      $button.html('Request Purchase <i class="bi bi-arrow-right"></i>').prop('disabled', false);
    }, 2200);
  });
  renderPurchaseBox();

  $(window).on('popstate', function (event) {
    const state = event.originalEvent.state;
    const pageName = state && state.page ? state.page : pageNameFromHash();
    if (pageName) {
      loadPage(pageName, {
        popstate: true,
        force: true,
        brand: state ? state.brand : null,
        category: state ? state.category : null
      });
    }
  });

  $.ajax({
    url: 'js/cars.json',
    type: 'GET',
    dataType: 'json',
    cache: false,
    success: function (cars) {
      allCars = prepareCars(cars);
      carsLoaded = true;
      $('#ajaxStatus').html(`<i class="bi bi-check-circle text-warning"></i><span>${cars.length} premium vehicles loaded successfully</span>`).delay(900).fadeOut(300);
      renderCars();
    },
    error: function () {
      carsLoadError = true;
      $('#ajaxStatus').html('<i class="bi bi-exclamation-triangle text-warning"></i><span>Unable to load local inventory. Open this project through VS Code Live Server, not file://.</span>').addClass('text-warning');
    }
  });

  const firstPage = pageNameFromHash() || 'home';
  const initialState = history.state;
  loadPage(firstPage + '.html', {
    initial: true,
    brand: initialState && initialState.brand,
    category: initialState && initialState.category
  });
});

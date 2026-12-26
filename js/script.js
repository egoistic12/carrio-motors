(function ($, window, document) {
  'use strict';

  var $window = $(window);
  var $body = $('body');
  var $loader = $('.page-loader');
  var animationFrame = null;

  function updateVisitorCounter() {
    var visits = 0;
    try {
      visits = Number(window.localStorage.getItem('carrio_demo_visits') || 0) + 1;
      window.localStorage.setItem('carrio_demo_visits', String(visits));
    } catch (error) {
      visits = 1;
    }
    $('#visitor-count').text(String(visits).padStart(5, '0'));
  }

  function updateClock() {
    var now = new Date();
    $('#ticker-date').text(new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).format(now));
    $('#ticker-time').text(new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(now));
  }

  function requestLocation() {
    var $button = $('#location-button');
    var $label = $('#ticker-location');
    if (!navigator.geolocation) {
      $label.text('Location unavailable');
      $button.find('small').text('Not supported');
      return;
    }
    $button.prop('disabled', true).find('small').text('Requesting…');
    navigator.geolocation.getCurrentPosition(function (position) {
      var latitude = position.coords.latitude.toFixed(2);
      var longitude = position.coords.longitude.toFixed(2);
      $label.text(latitude + ', ' + longitude);
      $button.find('small').text('Location shared');
      $button.prop('disabled', false);
    }, function (error) {
      var message = error.code === error.PERMISSION_DENIED ? 'Location permission denied' : 'Location unavailable';
      $label.text(message);
      $button.find('small').text('Try again');
      $button.prop('disabled', false);
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  }

  function getCurrentFilters() {
    return {
      query: $.trim($('#car-search').val()).toLowerCase(),
      brand: $('#brand-filter').val(),
      maxPrice: Number($('#price-filter').val()) || Infinity,
      fuel: $('#fuel-filter').val(),
      transmission: $('#transmission-filter').val(),
      category: $('#car-grid').attr('data-category') || ''
    };
  }

  function applyFilters() {
    var filters = getCurrentFilters();
    var matching = window.CarrioVehicles.getCars().filter(function (car) {
      var searchable = (car.brand + ' ' + car.model + ' ' + car.year).toLowerCase();
      return (!filters.query || searchable.indexOf(filters.query) !== -1) &&
        (!filters.brand || car.brand === filters.brand) &&
        car.price <= filters.maxPrice &&
        (!filters.fuel || car.fuel === filters.fuel) &&
        (!filters.transmission || car.transmission === filters.transmission) &&
        (!filters.category || car.category.indexOf(filters.category) !== -1);
    });
    window.CarrioVehicles.renderCars(matching);
  }

  function populateBrandFilter() {
    var $filter = $('#brand-filter');
    window.CarrioVehicles.brands.forEach(function (brand) {
      $('<option>').val(brand.name).text(brand.name).appendTo($filter);
    });
  }

  function updateEstimate() {
    var price = Math.max(0, Number($('#emi-price').val()) || 0);
    var downPayment = Math.max(0, Number($('#emi-down').val()) || 0);
    var annualRate = Math.max(0, Number($('#emi-rate').val()) || 0) / 100;
    var months = Number($('#emi-term').val()) || 60;
    var principal = Math.max(0, price - Math.min(price, downPayment));
    var monthlyRate = annualRate / 12;
    var monthlyPayment = monthlyRate === 0 ? principal / months : principal * monthlyRate / (1 - Math.pow(1 + monthlyRate, -months));
    $('#emi-monthly').text(new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(monthlyPayment || 0));
  }

  function setupReveal() {
    var nodes = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
      nodes.forEach(function (node) { observer.observe(node); });
    } else {
      nodes.forEach(function (node) { node.classList.add('is-visible'); });
    }
  }

  function animateStats() {
    var $stats = $('.stats-band');
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        $('.stat-item strong').each(function () {
          var $number = $(this);
          var target = Number($number.attr('data-count'));
          var suffix = $number.attr('data-suffix') || '';
          $({ value: 0 }).animate({ value: target }, {
            duration: 1300,
            easing: 'swing',
            step: function () { $number.text(Math.floor(this.value).toLocaleString('en-US') + suffix); },
            complete: function () { $number.text(target.toLocaleString('en-US') + suffix); }
          });
        });
        observer.disconnect();
      }, { threshold: 0.35 });
      observer.observe($stats[0]);
    }
  }

  function updateScrollState() {
    var scrollTop = $window.scrollTop();
    $('#back-to-top').toggleClass('visible', scrollTop > 450);
    if (window.innerWidth > 767) {
      $('.hero-video').css('transform', 'translate3d(0,' + Math.min(scrollTop * 0.12, 75) + 'px,0) scale(1.03)');
    }
    var currentId = 'home';
    $('main section[id]').each(function () {
      if (scrollTop + 120 >= $(this).offset().top) currentId = this.id;
    });
    $('.navbar-nav li').removeClass('active').each(function () {
      if ($(this).find('a').attr('href') === '#' + currentId) $(this).addClass('active');
    });
  }

  function initContactForm() {
    $('#contact-form').on('submit', function (event) {
      event.preventDefault();
      var form = this;
      var $feedback = $('#form-feedback');
      if (!form.checkValidity()) {
        $feedback.removeClass('success').addClass('error').text('Please complete the required fields with a valid email address.');
        $(form).find(':invalid').first().trigger('focus');
        return;
      }
      var payload = {
        name: $('#contact-name').val().trim(),
        email: $('#contact-email').val().trim(),
        phone: $('#contact-phone').val().trim(),
        subject: $('#contact-subject').val(),
        message: $('#contact-message').val().trim()
      };
      var $submit = $(form).find('[type="submit"]');
      $submit.prop('disabled', true).html('Checking enquiry <i class="fa fa-spinner fa-spin" aria-hidden="true"></i>');
      $feedback.removeClass('success error').text('');
      window.CarrioAjax.submitContactDemo(payload).done(function (response) {
        $feedback.removeClass('error').addClass('success').text(response.message);
        form.reset();
      }).fail(function () {
        $feedback.removeClass('success').addClass('error').text('The demo could not be completed. Please try again.');
      }).always(function () {
        $submit.prop('disabled', false).html('Send enquiry <i class="fa fa-long-arrow-right" aria-hidden="true"></i>');
      });
    });
  }

  function setupLegalModal() {
    $('[data-legal]').on('click', function () {
      var privacy = $(this).attr('data-legal') === 'privacy';
      $('#legal-title').text(privacy ? 'Privacy policy' : 'Terms & conditions');
      $('#legal-copy').html(privacy ?
        '<p>This front-end demonstration does not collect, store, or transmit personal information. The contact form uses a simulated local response, and the visitor counter is stored only in this browser.</p><p>Location is requested only after you select “Share location”. Coordinates are displayed on this page and are not saved.</p>' :
        '<p>Vehicle prices, specifications, finance estimates, availability, and warranty details shown here are illustrative examples and may not reflect current offers. Confirm all details with a Carrio Motors representative and the relevant manufacturer or lender.</p><p>Images and vehicle listings are demonstration content. A live dealership website would connect these interfaces to verified inventory and service systems.</p>');
    });
  }

  $(function () {
    updateVisitorCounter();
    updateClock();
    window.setInterval(updateClock, 1000);
    $('#copyright-year').text(new Date().getFullYear());
    populateBrandFilter();
    updateEstimate();
    initContactForm();
    setupLegalModal();
    animateStats();
    setupReveal();

    window.CarrioAjax.loadVehicles().done(function (cars) {
      window.CarrioVehicles.setCars(cars);
      setupReveal();
      applyFilters();
    }).fail(function () {
      $('#results-count').text('The collection could not be loaded. Please open this site through a local web server.');
      $('#car-grid').empty();
      $('#empty-state').prop('hidden', false).find('h3').text('Collection unavailable').end().find('p').text('AJAX data needs a local web server. Open the project at its localhost URL and refresh.');
      $('#brand-grid').html('<p class="brand-load-error">Brand counts are unavailable until the collection loads.</p>');
    });

    $('#car-search, #brand-filter, #price-filter, #fuel-filter, #transmission-filter').on('input change', function () {
      $('#car-grid').removeAttr('data-category');
      applyFilters();
    });
    $('#reset-filters, #empty-reset').on('click', function () {
      $('#car-search').val('');
      $('#brand-filter, #price-filter, #fuel-filter, #transmission-filter').val('');
      $('#car-grid').removeAttr('data-category');
      applyFilters();
    });

    $(document).on('click', '.brand-card', function () {
      var brand = $(this).attr('data-brand');
      $('#brand-filter').val(brand);
      $('#car-grid').removeAttr('data-category');
      applyFilters();
      $('html, body').animate({ scrollTop: $('#cars').offset().top - 68 }, 650);
    });
    $('[data-brand-link]').on('click', function () {
      $('#brand-filter').val($(this).attr('data-brand-link'));
      $('#car-grid').removeAttr('data-category');
      applyFilters();
    });
    $('.category-link').on('click', function () {
      var category = $(this).attr('data-category');
      $('#brand-filter, #price-filter, #fuel-filter, #transmission-filter').val('');
      $('#car-search').val('');
      $('#car-grid').attr('data-category', category);
      applyFilters();
      $('html, body').animate({ scrollTop: $('#cars').offset().top - 68 }, 650);
    });
    $(document).on('click', '.car-image-button, .details-link', function () {
      window.CarrioVehicles.renderVehicleModal($(this).attr('data-car-id'));
    });
    $(document).on('click', '.vehicle-contact', function () {
      $('#contact-subject').val('Vehicle enquiry');
      window.setTimeout(function () { $('#contact-name').trigger('focus'); }, 500);
    });

    $('.gallery-filter').on('click', function () {
      $('.gallery-filter').removeClass('active');
      $(this).addClass('active');
      window.CarrioVehicles.renderGallery($(this).attr('data-filter'));
      setupReveal();
    });
    $(document).on('click', '.gallery-tile', function () {
      $('#gallery-modal-image').attr({ src: $(this).attr('data-full'), alt: $(this).find('img').attr('alt') });
      $('#gallery-modal-caption').text($(this).attr('data-caption'));
      $('#gallery-modal').modal('show');
    });
    $('#gallery-modal').on('hidden.bs.modal', function () { $('#gallery-modal-image').removeAttr('src'); });

    $('#emi-price, #emi-down, #emi-rate, #emi-term').on('input change', updateEstimate);
    $('#location-button').on('click', requestLocation);
    $('#back-to-top').on('click', function () { $('html, body').animate({ scrollTop: 0 }, 650); });

    $(document).on('click', 'a[href^="#"]', function (event) {
      var targetId = $(this).attr('href');
      var $target = $(targetId);
      if (!$target.length || $(this).attr('data-dismiss')) return;
      event.preventDefault();
      if ($('#main-nav').hasClass('in')) $('.navbar-toggle').trigger('click');
      $('html, body').stop().animate({ scrollTop: $target.offset().top - 68 }, 650);
    });

    $window.on('scroll', function () {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      animationFrame = window.requestAnimationFrame(updateScrollState);
    });
    updateScrollState();
    window.setTimeout(function () { $loader.addClass('loaded'); }, 350);
  });
})(jQuery, window, document);

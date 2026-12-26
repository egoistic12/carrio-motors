(function ($, window) {
  'use strict';

  var cars = [];
  var currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  var brands = [
    { name: 'BMW', description: 'Precision, with a pulse.', mark: 'BMW' },
    { name: 'Audi', description: 'Progress in every detail.', mark: 'AUDI' },
    { name: 'Hyundai', description: 'Thoughtful innovation.', mark: 'HYUNDAI' },
    { name: 'Jeep', description: 'Born for the open road.', mark: 'Jeep' },
    { name: 'Suzuki', description: 'Small footprint. Big spirit.', mark: 'SUZUKI' },
    { name: 'Kia', description: 'Movement with intention.', mark: 'Kia' },
    { name: 'MG Motors', description: 'A new kind of excitement.', mark: 'MG' },
    { name: 'Mercedes-Benz', description: 'The best or nothing.', mark: 'M-B' },
    { name: 'Toyota', description: 'Confidence for every mile.', mark: 'TOYOTA' },
    { name: 'Honda', description: 'Engineered around you.', mark: 'HONDA' },
    { name: 'Porsche', description: 'There is no substitute.', mark: 'PORSCHE' },
    { name: 'Land Rover', description: 'Capability, beautifully made.', mark: 'LAND ROVER' }
  ];
  var galleryItems = [
    { category: 'Luxury', title: 'The art of arrival', image: 'photo-1618843479313-40f8afb4b4d8' },
    { category: 'Sports', title: 'A study in motion', image: 'photo-1503376780353-7e6692767b70' },
    { category: 'SUV', title: 'Take the long way', image: 'photo-1519641471654-76ce0107ad1b' },
    { category: 'Showroom', title: 'A considered welcome', image: 'photo-1492144534655-ae79c964c9d7' },
    { category: 'Luxury', title: 'Quiet confidence', image: 'photo-1555215695-3004980ad54e' },
    { category: 'Sports', title: 'Pure expression', image: 'photo-1544829099-b9a0c07fad1a' },
    { category: 'SUV', title: 'Room to roam', image: 'photo-1533473359331-0135ef1b58bf' },
    { category: 'Showroom', title: 'Details, delivered', image: 'photo-1492144534655-ae79c964c9d7' },
    { category: 'Luxury', title: 'Every line considered', image: 'photo-1606664515524-ed2f786a0bd6' },
    { category: 'Sports', title: 'Made for the moment', image: 'photo-1542362567-b07e54358753' },
    { category: 'SUV', title: 'Ready for anything', image: 'photo-1533473359331-0135ef1b58bf' },
    { category: 'Showroom', title: 'Meet your next drive', image: 'photo-1489824904134-891ab64532f1' },
    { category: 'Luxury', title: 'A softer kind of power', image: 'photo-1614200187524-dc4b892acf16' },
    { category: 'Sports', title: 'Precision in profile', image: 'photo-1494976388531-d1058494cdd8' },
    { category: 'SUV', title: 'Find your horizon', image: 'photo-1517760444937-f6397edcbbcd' },
    { category: 'Showroom', title: 'The Carrio experience', image: 'photo-1493238792000-8113da705763' },
    { category: 'Luxury', title: 'A world of detail', image: 'photo-1617814076367-b759c7d7e738' },
    { category: 'Sports', title: 'A little more alive', image: 'photo-1552519507-da3b142c6e3d' },
    { category: 'SUV', title: 'Built to go further', image: 'photo-1517026575980-3e1e2dedeab4' },
    { category: 'Showroom', title: 'Good things ahead', image: 'photo-1603386329225-868f9b1ee6c9' },
    { category: 'Customer', title: 'A first drive to remember', image: 'photo-1489824904134-891ab64532f1' },
    { category: 'Customer', title: 'Made for the miles ahead', image: 'photo-1493238792000-8113da705763' },
    { category: 'Events', title: 'An evening with Carrio', image: 'photo-1519608487953-e999c86e7455' },
    { category: 'Events', title: 'The collection, together', image: 'photo-1506157786151-b8491531f063' }
  ];

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
    });
  }

  function imageUrl(id, width) {
    return 'https://images.unsplash.com/' + id + '?auto=format&fit=crop&w=' + (width || 1000) + '&q=82';
  }

  function brandCount(name) {
    return cars.filter(function (car) { return car.brand === name; }).length;
  }

  function renderBrands() {
    var markup = brands.map(function (brand, index) {
      var firstCar = cars.find(function (car) { return car.brand === brand.name; });
      var image = firstCar ? firstCar.image : imageUrl('photo-1492144534655-ae79c964c9d7', 700);
      var count = brandCount(brand.name);
      return '<button class="brand-card reveal" type="button" data-brand="' + escapeHtml(brand.name) + '" style="--brand-photo:url(\'' + escapeHtml(image) + '\')">' +
        '<span class="brand-card-top"><span class="brand-mark brand-mark-' + (index + 1) + '">' + escapeHtml(brand.mark) + '</span><i class="fa fa-long-arrow-right" aria-hidden="true"></i></span>' +
        '<span class="brand-card-bottom"><strong>' + escapeHtml(brand.name) + '</strong><span>' + escapeHtml(brand.description) + '</span><small>' + count + (count === 1 ? ' featured vehicle' : ' featured vehicles') + '</small></span></button>';
    }).join('');
    $('#brand-grid').html(markup);
  }

  function renderCarCard(car, index) {
    var brand = escapeHtml(car.brand);
    var model = escapeHtml(car.model);
    return '<article class="car-card" data-car-id="' + escapeHtml(car.id) + '" style="--card-delay:' + (index % 4) * 70 + 'ms">' +
      '<button class="car-image-button" type="button" data-car-id="' + escapeHtml(car.id) + '" aria-label="View ' + brand + ' ' + model + '"><img src="' + escapeHtml(car.image) + '" alt="' + brand + ' ' + model + '" loading="lazy"><span class="car-year">' + escapeHtml(car.year) + '</span><span class="image-arrow"><i class="fa fa-arrow-up" aria-hidden="true"></i></span></button>' +
      '<div class="car-card-content"><div class="car-card-meta"><span>' + brand + '</span><span>' + escapeHtml(car.fuel) + '</span></div><h3>' + model + '</h3><div class="car-spec-line"><span><i class="fa fa-cog" aria-hidden="true"></i> ' + escapeHtml(car.transmission) + '</span><span><i class="fa fa-tachometer" aria-hidden="true"></i> ' + escapeHtml(car.performance.split('·')[0].trim()) + '</span></div><div class="car-card-bottom"><strong>' + currency.format(car.price) + '</strong><button class="details-link" type="button" data-car-id="' + escapeHtml(car.id) + '">View details <i class="fa fa-long-arrow-right" aria-hidden="true"></i></button></div></div></article>';
  }

  function renderCars(list) {
    var $grid = $('#car-grid');
    $grid.html(list.map(renderCarCard).join(''));
    $('#results-count').text(list.length + (list.length === 1 ? ' vehicle' : ' vehicles') + ' in the collection');
    $('#empty-state').prop('hidden', list.length !== 0);
  }

  function renderVehicleModal(id) {
    var car = cars.find(function (entry) { return entry.id === id; });
    if (!car) return;
    var features = car.features.map(function (feature) { return '<li><i class="fa fa-check" aria-hidden="true"></i>' + escapeHtml(feature) + '</li>'; }).join('');
    var categories = car.category.map(escapeHtml).join(' <span>·</span> ');
    var markup = '<div class="vehicle-detail"><div class="vehicle-detail-image"><img src="' + escapeHtml(car.image) + '" alt="' + escapeHtml(car.brand + ' ' + car.model) + '"><span class="vehicle-detail-year">' + escapeHtml(car.year) + ' / ' + escapeHtml(car.mileage) + '</span></div>' +
      '<div class="vehicle-detail-copy"><p class="eyebrow">' + escapeHtml(car.brand) + ' <span>·</span> ' + categories + '</p><h2 id="vehicle-modal-title">' + escapeHtml(car.model) + '</h2><p class="vehicle-detail-price">' + currency.format(car.price) + '</p>' +
      '<div class="spec-grid"><div><span>POWERTRAIN</span><strong>' + escapeHtml(car.engine) + '</strong></div><div><span>TRANSMISSION</span><strong>' + escapeHtml(car.transmission) + '</strong></div><div><span>FUEL TYPE</span><strong>' + escapeHtml(car.fuel) + '</strong></div><div><span>PERFORMANCE</span><strong>' + escapeHtml(car.performance) + '</strong></div><div><span>EXTERIOR</span><strong>' + escapeHtml(car.color) + '</strong></div><div><span>DEALER</span><strong>' + escapeHtml(car.location) + '</strong></div></div>' +
      '<h3>Features &amp; technology</h3><ul class="feature-list">' + features + '</ul><div class="vehicle-warranty"><i class="fa fa-shield" aria-hidden="true"></i><span><strong>Illustrative warranty</strong>' + escapeHtml(car.warranty) + ' · Confirm exact terms with the manufacturer.</span></div><a class="btn btn-gold vehicle-contact" href="#contact" data-dismiss="modal">Contact this dealer <i class="fa fa-long-arrow-right" aria-hidden="true"></i></a></div></div>';
    $('#vehicle-modal-content').html(markup);
    $('#vehicle-modal').modal('show');
  }

  function renderGallery(filter) {
    var items = filter && filter !== 'all' ? galleryItems.filter(function (item) { return item.category === filter; }) : galleryItems;
    var markup = items.map(function (item, index) {
      var alt = escapeHtml(item.title + ' - ' + item.category + ' vehicle');
      return '<button class="gallery-tile reveal ' + (index % 7 === 0 ? 'gallery-tile-wide' : '') + '" type="button" data-full="' + imageUrl(item.image, 1800) + '" data-caption="' + escapeHtml(item.title) + '" aria-label="Open image: ' + alt + '"><img src="' + imageUrl(item.image, 900) + '" alt="' + alt + '" loading="lazy"><span class="gallery-overlay"><small>' + escapeHtml(item.category) + '</small><strong>' + escapeHtml(item.title) + '</strong><i class="fa fa-expand" aria-hidden="true"></i></span></button>';
    }).join('');
    $('#gallery-grid').html(markup);
  }

  window.CarrioVehicles = {
    brands: brands,
    getCars: function () { return cars.slice(); },
    setCars: function (items) { cars = items; renderBrands(); renderCars(cars); renderGallery('all'); },
    renderCars: renderCars,
    renderVehicleModal: renderVehicleModal,
    renderGallery: renderGallery
  };
})(jQuery, window);

(function ($, window) {
  'use strict';

  window.CarrioAjax = {
    loadVehicles: function () {
      return $.ajax({
        url: 'data/cars.json',
        method: 'GET',
        dataType: 'json',
        cache: true
      });
    },
    submitContactDemo: function (payload) {
      return $.ajax({
        url: 'demo://contact',
        method: 'POST',
        data: JSON.stringify(payload),
        contentType: 'application/json',
        dataType: 'json',
        demoRequest: true
      });
    }
  };

  // Keep the form demonstration local: this AJAX transport never sends visitor data over the network.
  $.ajaxTransport('+json', function (options) {
    if (!options.demoRequest || options.url.indexOf('demo://contact') !== 0) return;
    return {
      send: function (headers, complete) {
        window.setTimeout(function () {
          complete(200, 'OK', {
            json: { success: true, message: 'Your enquiry has been checked in this browser. No information was sent or saved.' }
          }, 'Content-Type: application/json\r\n');
        }, 450);
      },
      abort: function () {}
    };
  });
})(jQuery, window);

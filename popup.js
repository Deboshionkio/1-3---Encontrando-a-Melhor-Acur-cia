// Popup script to display analyzed data

document.addEventListener('DOMContentLoaded', function() {
  chrome.storage.local.get(['productData'], function(result) {
    const data = result.productData || {};

    document.getElementById('product-name').textContent = data.productName || 'N/A';
    document.getElementById('seller-name').textContent = data.sellerName || 'N/A';
    document.getElementById('seller-rating').textContent = data.sellerRating ? data.sellerRating + '/5' : 'N/A';
    document.getElementById('total-sales').textContent = data.totalSales || 'N/A';
    document.getElementById('price').textContent = data.price ? 'R$ ' + data.price.toFixed(2) : 'N/A';

    // Calculate estimated monthly sales (assuming total sales are over a period, but since no period is given, use a placeholder)
    // For simplicity, assume total sales are annual, divide by 12
    const monthlySales = data.totalSales ? Math.round(data.totalSales / 12) : null;
    document.getElementById('monthly-sales').textContent = monthlySales || 'N/A';

    // Estimated monthly revenue
    const monthlyRevenue = data.price && monthlySales ? (data.price * monthlySales).toFixed(2) : null;
    document.getElementById('monthly-revenue').textContent = monthlyRevenue ? 'R$ ' + monthlyRevenue : 'N/A';

    // Seller reliability based on rating
    let reliability = 'Unknown';
    if (data.sellerRating) {
      if (data.sellerRating >= 4.5) reliability = 'Very Reliable';
      else if (data.sellerRating >= 4.0) reliability = 'Reliable';
      else if (data.sellerRating >= 3.5) reliability = 'Moderate';
      else reliability = 'Low Reliability';
    }
    document.getElementById('reliability').textContent = reliability;
  });
});
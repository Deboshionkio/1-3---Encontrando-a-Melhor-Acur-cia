// Content script to extract data from Mercado Livre product pages

function extractProductData() {
  const data = {};

  // Product name
  const productNameElement = document.querySelector('h1.ui-pdp-title');
  data.productName = productNameElement ? productNameElement.textContent.trim() : 'N/A';

  // Seller name
  const sellerElement = document.querySelector('.ui-pdp-seller__link-trigger');
  data.sellerName = sellerElement ? sellerElement.textContent.trim() : 'N/A';

  // Seller reputation (rating)
  const ratingElement = document.querySelector('.ui-pdp-seller__rating-number');
  data.sellerRating = ratingElement ? parseFloat(ratingElement.textContent.trim()) : null;

  // Number of sales (if available)
  const salesElement = document.querySelector('.ui-pdp-subtitle');
  if (salesElement && salesElement.textContent.includes('vendidos')) {
    const salesMatch = salesElement.textContent.match(/(\d+)\s*vendidos/);
    data.totalSales = salesMatch ? parseInt(salesMatch[1]) : null;
  } else {
    data.totalSales = null;
  }

  // Product price
  const priceElement = document.querySelector('.andes-money-amount__fraction');
  data.price = priceElement ? parseFloat(priceElement.textContent.replace('.', '').replace(',', '.')) : null;

  // Store data in localStorage for popup access
  chrome.storage.local.set({ productData: data });

  return data;
}

// Run extraction when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', extractProductData);
} else {
  extractProductData();
}

// Also run on dynamic content changes (e.g., AJAX loaded content)
const observer = new MutationObserver(extractProductData);
observer.observe(document.body, { childList: true, subtree: true });
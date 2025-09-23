/**
 * Barcode Scanner Module
 * Implements camera-based barcode scanning for food products
 */

class BarcodeScanner {
    constructor() {
        this.isScanning = false;
        this.stream = null;
        this.video = null;
        this.canvas = null;
        this.scannerWorker = null;
        this.initializeScanner();
    }

    async initializeScanner() {
        // Check for barcode scanning support
        if (!('BarcodeDetector' in window)) {
            console.log('Native BarcodeDetector not available, will use ZXing library');
            await this.loadZXingLibrary();
        }
    }

    async loadZXingLibrary() {
        try {
            // Load ZXing library dynamically
            const script = document.createElement('script');
            script.src = 'https://unpkg.com/@zxing/library@0.20.0/umd/index.min.js';
            script.onload = () => {
                this.zxingReader = new ZXing.BrowserMultiFormatReader();
                console.log('ZXing library loaded successfully');
            };
            document.head.appendChild(script);
        } catch (error) {
            console.error('Failed to load ZXing library:', error);
        }
    }

    async startScanning(videoElement, onBarcodeDetected, onError) {
        try {
            this.video = videoElement;
            this.onBarcodeDetected = onBarcodeDetected;
            this.onError = onError;

            // Request camera permission
            const constraints = {
                video: {
                    facingMode: { ideal: 'environment' }, // Prefer back camera
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            };

            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            this.video.srcObject = this.stream;
            
            await new Promise((resolve) => {
                this.video.onloadedmetadata = resolve;
            });

            await this.video.play();
            this.isScanning = true;

            // Start scanning loop
            this.scanLoop();

            return true;
        } catch (error) {
            console.error('Error starting barcode scanner:', error);
            this.onError(error);
            return false;
        }
    }

    async scanLoop() {
        if (!this.isScanning) return;

        try {
            // Try native BarcodeDetector first
            if ('BarcodeDetector' in window) {
                await this.scanWithNativeDetector();
            } else if (this.zxingReader) {
                await this.scanWithZXing();
            }
        } catch (error) {
            console.log('Scan attempt failed:', error);
        }

        // Continue scanning
        if (this.isScanning) {
            requestAnimationFrame(() => this.scanLoop());
        }
    }

    async scanWithNativeDetector() {
        const detector = new BarcodeDetector({
            formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39']
        });

        const barcodes = await detector.detect(this.video);
        
        if (barcodes.length > 0) {
            const barcode = barcodes[0];
            console.log('Barcode detected:', barcode.rawValue);
            this.handleBarcodeDetection(barcode.rawValue);
        }
    }

    async scanWithZXing() {
        if (!this.canvas) {
            this.canvas = document.createElement('canvas');
        }

        this.canvas.width = this.video.videoWidth;
        this.canvas.height = this.video.videoHeight;
        
        const context = this.canvas.getContext('2d');
        context.drawImage(this.video, 0, 0);

        try {
            const result = await this.zxingReader.decodeFromCanvas(this.canvas);
            if (result) {
                console.log('Barcode detected with ZXing:', result.text);
                this.handleBarcodeDetection(result.text);
            }
        } catch (error) {
            // No barcode found in this frame, continue scanning
        }
    }

    handleBarcodeDetection(barcode) {
        if (this.isScanning) {
            this.stopScanning();
            this.onBarcodeDetected(barcode);
        }
    }

    stopScanning() {
        this.isScanning = false;
        
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }

        if (this.video) {
            this.video.srcObject = null;
        }
    }

    async lookupProduct(barcode) {
        try {
            // Try Open Food Facts first
            const openFoodFactsResult = await this.lookupOpenFoodFacts(barcode);
            if (openFoodFactsResult) {
                return openFoodFactsResult;
            }

            // Try UPC Database as backup
            const upcResult = await this.lookupUPCDatabase(barcode);
            if (upcResult) {
                return upcResult;
            }

            throw new Error('Product not found in any database');
        } catch (error) {
            console.error('Product lookup failed:', error);
            throw error;
        }
    }

    async lookupOpenFoodFacts(barcode) {
        try {
            const response = await fetch(
                `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`
            );

            if (!response.ok) {
                throw new Error('Product not found in Open Food Facts');
            }

            const data = await response.json();
            
            if (data.status === 1 && data.product) {
                return this.parseOpenFoodFactsProduct(data.product);
            }

            return null;
        } catch (error) {
            console.error('Open Food Facts lookup failed:', error);
            return null;
        }
    }

    parseOpenFoodFactsProduct(product) {
        return {
            name: product.product_name || product.product_name_en || 'Unknown Product',
            brand: product.brands || '',
            barcode: product.code,
            imageUrl: product.image_url,
            nutrition: {
                calories: product.nutriments?.['energy-kcal_100g'] || 0,
                protein: product.nutriments?.['proteins_100g'] || 0,
                carbs: product.nutriments?.['carbohydrates_100g'] || 0,
                fat: product.nutriments?.['fat_100g'] || 0,
                fiber: product.nutriments?.['fiber_100g'] || 0,
                sugar: product.nutriments?.['sugars_100g'] || 0,
                sodium: product.nutriments?.['sodium_100g'] || 0
            },
            servingSize: product.serving_size || '100g',
            source: 'openfoodfacts'
        };
    }

    async lookupUPCDatabase(barcode) {
        // Fallback for when Open Food Facts doesn't have the product
        try {
            // Note: This would require API key for production use
            const response = await fetch(
                `https://api.upcitemdb.com/prod/trial/lookup?upc=${barcode}`
            );

            if (!response.ok) {
                throw new Error('UPC Database lookup failed');
            }

            const data = await response.json();
            
            if (data.items && data.items.length > 0) {
                const item = data.items[0];
                return {
                    name: item.title || 'Unknown Product',
                    brand: item.brand || '',
                    barcode: barcode,
                    imageUrl: null,
                    nutrition: {
                        calories: 250, // Default estimate
                        protein: 0,
                        carbs: 0,
                        fat: 0,
                        fiber: 0,
                        sugar: 0,
                        sodium: 0
                    },
                    servingSize: '100g',
                    source: 'upcitemdb'
                };
            }

            return null;
        } catch (error) {
            console.error('UPC Database lookup failed:', error);
            return null;
        }
    }

    // Store scanned products locally for offline access
    async cacheProduct(product) {
        try {
            const cache = await caches.open('barcode-products-v1');
            const response = new Response(JSON.stringify(product));
            await cache.put(`/product/${product.barcode}`, response);
            
            // Also store in localStorage for quick access
            const storedProducts = JSON.parse(localStorage.getItem('scannedProducts') || '{}');
            storedProducts[product.barcode] = product;
            localStorage.setItem('scannedProducts', JSON.stringify(storedProducts));
        } catch (error) {
            console.error('Failed to cache product:', error);
        }
    }

    async getCachedProduct(barcode) {
        try {
            // Try localStorage first (fastest)
            const storedProducts = JSON.parse(localStorage.getItem('scannedProducts') || '{}');
            if (storedProducts[barcode]) {
                return storedProducts[barcode];
            }

            // Try cache API
            const cache = await caches.open('barcode-products-v1');
            const response = await cache.match(`/product/${barcode}`);
            
            if (response) {
                const product = await response.json();
                return product;
            }

            return null;
        } catch (error) {
            console.error('Failed to get cached product:', error);
            return null;
        }
    }
}

// Export for use in other modules
window.BarcodeScanner = BarcodeScanner;
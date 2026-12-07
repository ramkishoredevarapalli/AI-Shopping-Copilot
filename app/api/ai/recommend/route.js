import { NextResponse } from 'next/server';
import { additionalIPhones } from '@/lib/additional-iphones';
const products = [
    {
        id: 1, brand: 'OnePlus', modelName: '13', description: 'Flagship performance phone',
        productImageUrl: 'https://static.androidworld.nl/orca/products/24454/oneplus-13.png',
        processor: 'Snapdragon 8 Elite', gpu: 'Adreno 830', displayType: 'LTPO AMOLED', displaySize: 6.8,
        refreshRate: 120, rearCamera: '50MP triple camera', frontCamera: '32MP', batteryMah: 6000,
        chargingWatts: 100, operatingSystem: 'Android 15', softwareSupport: '4 Android updates',
        specSourceUrl: 'https://www.oneplus.in/13', lastVerifiedDate: '2026-01-15',
        gamingBenchmark: 92, cameraBenchmark: 82, batteryBenchmark: 88,
        variants: [
            { id: 1, productId: 1, ramGb: 12, storageGb: 256, currentPrice: 69999, originalPrice: 79999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://www.oneplus.in/13/buy', priceVerifiedAt: '2026-01-15T00:00:00Z' },
            { id: 2, productId: 1, ramGb: 16, storageGb: 512, currentPrice: 79999, originalPrice: 89999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://www.oneplus.in/13/buy', priceVerifiedAt: '2026-01-15T00:00:00Z' },
        ],
    },
    {
        id: 2, brand: 'Google', modelName: 'Pixel 9 Pro', description: 'Camera-first flagship phone',
        productImageUrl: 'https://cdn.idealo.com/folder/Product/204671/0/204671034/s1_produktbild_max/google-pixel-9-pro-128gb-porcelain.jpg',
        processor: 'Tensor G4', gpu: 'Immortalis-G715', displayType: 'LTPO OLED', displaySize: 6.3,
        refreshRate: 120, rearCamera: '50MP triple camera', frontCamera: '42MP', batteryMah: 4700,
        chargingWatts: 45, operatingSystem: 'Android 14', softwareSupport: '7 years updates',
        specSourceUrl: 'https://store.google.com/product/pixel_9_pro_specs', lastVerifiedDate: '2026-01-15',
        gamingBenchmark: 72, cameraBenchmark: 95, batteryBenchmark: 79,
        variants: [{ id: 3, productId: 2, ramGb: 16, storageGb: 256, currentPrice: 99999, originalPrice: 109999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://store.google.com/in/product/pixel_9_pro', priceVerifiedAt: '2026-01-15T00:00:00Z' }],
    },
    {
        id: 3, brand: 'Samsung', modelName: 'Galaxy S25 Ultra', description: 'Large premium flagship',
        productImageUrl: 'https://a.allegroimg.com/original/29396e/aad7eddb47c6901eedd8a044fcbf/Okostelefon-Samsung-Galaxy-S25-Ultra-in-Titanium-Gray',
        processor: 'Snapdragon 8 Elite', gpu: 'Adreno 830', displayType: 'Dynamic AMOLED 2X', displaySize: 6.9,
        refreshRate: 120, rearCamera: '200MP quad camera', frontCamera: '12MP', batteryMah: 5000,
        chargingWatts: 45, operatingSystem: 'Android 15', softwareSupport: '7 years updates',
        specSourceUrl: 'https://www.samsung.com/in/smartphones/galaxy-s25-ultra/specs/', lastVerifiedDate: '2026-01-15',
        gamingBenchmark: 90, cameraBenchmark: 91, batteryBenchmark: 86,
        variants: [
            { id: 4, productId: 3, ramGb: 12, storageGb: 256, currentPrice: 129999, originalPrice: 144999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://www.samsung.com/in/smartphones/galaxy-s25-ultra/buy/', priceVerifiedAt: '2026-01-15T00:00:00Z' },
            { id: 5, productId: 3, ramGb: 12, storageGb: 512, currentPrice: 139999, originalPrice: 154999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://www.samsung.com/in/smartphones/galaxy-s25-ultra/buy/', priceVerifiedAt: '2026-01-15T00:00:00Z' },
        ],
    },
    {
        id: 4, brand: 'Motorola', modelName: 'Edge 50 Fusion', description: 'Balanced midrange phone',
        productImageUrl: 'https://ticohouse.com/cdn/shop/files/MotorolaTelefonoCelularEdge50Fusion_256GB_7_1024x1024_53f5b708-4d79-4d9b-94b6-743badf6e487.webp?v=1724106004&width=1024',
        processor: 'Snapdragon 7s Gen 2', gpu: 'Adreno 710', displayType: 'pOLED', displaySize: 6.7,
        refreshRate: 144, rearCamera: '50MP dual camera', frontCamera: '32MP', batteryMah: 5000,
        chargingWatts: 68, operatingSystem: 'Android 14', softwareSupport: '3 years updates',
        specSourceUrl: 'https://www.motorola.in/smartphones/motorola-edge-50-fusion/specs', lastVerifiedDate: '2026-01-15',
        gamingBenchmark: 66, cameraBenchmark: 70, batteryBenchmark: 82,
        variants: [{ id: 6, productId: 4, ramGb: 8, storageGb: 128, currentPrice: 24999, originalPrice: 29999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://www.motorola.in/smartphones/motorola-edge-50-fusion/buy', priceVerifiedAt: '2026-01-15T00:00:00Z' }],
    },
    {
        id: 5, brand: 'Motorola', modelName: 'Edge 60 Fusion', description: 'Camera-focused midrange phone',
        productImageUrl: 'https://media.falabella.com/falabellaCL/17441914_1/w%3D1500%2Ch%3D1500%2Cfit%3Dpad',
        processor: 'MediaTek Dimensity 7400', gpu: 'Arm Mali-G615 MC2', displayType: 'pOLED', displaySize: 6.67,
        refreshRate: 120, rearCamera: '50MP Sony LYTIA 700C with OIS, 13MP ultrawide', frontCamera: '32MP', batteryMah: 5500,
        chargingWatts: 68, operatingSystem: 'Android 15', softwareSupport: '3 OS upgrades + 4 years security updates',
        specSourceUrl: 'https://www.motorola.in/smartphones-motorola-edge-60-fusion/p?skuId=491', lastVerifiedDate: '2026-10-26',
        gamingBenchmark: 72, cameraBenchmark: 79, batteryBenchmark: 86,
        variants: [{ id: 7, productId: 5, ramGb: 8, storageGb: 256, currentPrice: 29999, originalPrice: 37999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://www.motorola.in/smartphones-motorola-edge-60-fusion/p?skuId=491', priceVerifiedAt: '2026-10-26T00:00:00Z' }],
    },
    {
        id: 6, brand: 'Motorola', modelName: 'Edge 60 Pro', description: 'Three-camera phone with optical telephoto zoom',
        productImageUrl: 'https://img1.kakaku.k-img.com/images/productimage/fullscale/K0001695590.jpg',
        processor: 'MediaTek Dimensity 8350', gpu: 'Mali-G615 MC6', displayType: 'pOLED', displaySize: 6.7,
        refreshRate: 120, rearCamera: '50MP main with OIS, 50MP ultrawide, 10MP telephoto with 3x optical zoom', frontCamera: '50MP', batteryMah: 6000,
        chargingWatts: 90, operatingSystem: 'Android 15', softwareSupport: '3 OS upgrades + 4 years security updates',
        specSourceUrl: 'https://www.motorola.in/smartphones-motorola-edge-60-pro/p?skuId=571', lastVerifiedDate: '2026-10-26',
        gamingBenchmark: 82, cameraBenchmark: 91, batteryBenchmark: 92,
        variants: [{ id: 8, productId: 6, ramGb: 8, storageGb: 256, currentPrice: 33999, originalPrice: 40999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://www.motorola.in/smartphones-motorola-edge-60-pro/p?skuId=571', priceVerifiedAt: '2026-10-26T00:00:00Z' }],
    },
    {
        id: 7, brand: 'OnePlus', modelName: '13R', description: 'Camera and performance phone with optical telephoto zoom',
        productImageUrl: 'https://cdn.mobilecity.vn/mobilecity-vn/images/2025/01/oneplus-13r-kem.jpg',
        processor: 'Snapdragon 8 Gen 3', gpu: 'Adreno 750', displayType: 'LTPO AMOLED', displaySize: 6.78,
        refreshRate: 120, rearCamera: '50MP main with OIS, 50MP telephoto with 2x optical zoom, 8MP ultrawide', frontCamera: '16MP', batteryMah: 6000,
        chargingWatts: 80, operatingSystem: 'Android 15', softwareSupport: 'See manufacturer support page',
        specSourceUrl: 'https://www.oneplus.in/13r/specs', lastVerifiedDate: '2026-10-26',
        gamingBenchmark: 90, cameraBenchmark: 84, batteryBenchmark: 92,
        variants: [
            { id: 9, productId: 7, ramGb: 12, storageGb: 256, currentPrice: 42999, originalPrice: 42999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://www.oneplus.in/13r/specs', priceVerifiedAt: '2026-10-26T00:00:00Z' },
            { id: 10, productId: 7, ramGb: 16, storageGb: 512, currentPrice: 49999, originalPrice: 49999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://www.oneplus.in/13r/specs', priceVerifiedAt: '2026-10-26T00:00:00Z' },
        ],
    },
    {
        id: 8, brand: 'iQOO', modelName: 'Z11 Lite 44W 5G', description: 'Entry-level 5G phone with a large battery',
        productImageUrl: 'https://in-exstatic-vivofs.vivo.com/gdHFRinHEMrj3yPG/1784619114818/5c365232d02f17bfbccbc3727b1a4d83.png',
        processor: 'MediaTek Dimensity 6300', gpu: 'Mali-G57 MC2', displayType: 'LCD', displaySize: 6.74,
        refreshRate: 120, rearCamera: '50MP Sony main camera', frontCamera: '5MP', batteryMah: 6500,
        chargingWatts: 44, operatingSystem: 'OriginOS 6', softwareSupport: 'See manufacturer support page',
        specSourceUrl: 'https://shop.iqoo.com/in/product/2077?skuId=8477', lastVerifiedDate: '2026-10-26',
        gamingBenchmark: 55, cameraBenchmark: 58, batteryBenchmark: 91,
        variants: [{ id: 11, productId: 8, ramGb: 4, storageGb: 128, currentPrice: 19999, originalPrice: 33999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://shop.iqoo.com/in/product/2077?skuId=8477', priceVerifiedAt: '2026-10-26T00:00:00Z' }],
    },
    {
        id: 9, brand: 'Xiaomi', modelName: 'Redmi Note 15 Pro+ 5G', description: '200MP OIS camera and fast charging',
        productImageUrl: 'https://media.materiel.net/r900/products/MN0006310908.jpg',
        processor: 'Snapdragon 7s Gen 4', gpu: 'Adreno GPU', displayType: 'AMOLED', displaySize: 6.83,
        refreshRate: 120, rearCamera: '200MP main with OIS, 8MP ultrawide', frontCamera: '32MP', batteryMah: 6500,
        chargingWatts: 100, operatingSystem: 'Xiaomi HyperOS 3', softwareSupport: 'See manufacturer support page',
        specSourceUrl: 'https://www.mi.com/in/product/redmi-note-15-pro-plus-5g/specs/', lastVerifiedDate: '2026-10-26',
        gamingBenchmark: 78, cameraBenchmark: 90, batteryBenchmark: 92,
        variants: [{ id: 12, productId: 9, ramGb: 8, storageGb: 256, currentPrice: 39999, originalPrice: 49999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://store.mi.com/in/products/448-0-0-0', priceVerifiedAt: '2026-10-26T00:00:00Z' }],
    },
    {
        id: 10, brand: 'iQOO', modelName: 'Neo 10', description: 'High-performance phone with a 144Hz display',
        productImageUrl: 'https://i.gadgets360cdn.com/products/large/iQOO-Neo-10-DB-709x800-1732886276.jpg?downsize=%2A%3A40',
        processor: 'Snapdragon 8s Gen 4', gpu: 'Adreno GPU', displayType: 'AMOLED', displaySize: 6.78,
        refreshRate: 144, rearCamera: '50MP Sony OIS main camera, 8MP ultrawide', frontCamera: '32MP', batteryMah: 7000,
        chargingWatts: 120, operatingSystem: 'Funtouch OS 15', softwareSupport: 'See manufacturer support page',
        specSourceUrl: 'https://shop.iqoo.com/in/product/2063?skuId=8452', lastVerifiedDate: '2026-10-26',
        gamingBenchmark: 96, cameraBenchmark: 77, batteryBenchmark: 96,
        variants: [{ id: 13, productId: 10, ramGb: 8, storageGb: 256, currentPrice: 43999, originalPrice: 45999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://shop.iqoo.com/in/product/2063?skuId=8452', priceVerifiedAt: '2026-10-26T00:00:00Z' }],
    },
    {
        id: 11, brand: 'vivo', modelName: 'V50', description: 'ZEISS portrait cameras with a large battery',
        productImageUrl: 'https://media.gadgetbytenepal.com/2025/02/Vivo-V50-Titanium-Grey.jpg',
        processor: 'Snapdragon 7 Gen 3', gpu: 'Adreno GPU', displayType: 'AMOLED', displaySize: 6.77,
        refreshRate: 120, rearCamera: '50MP OIS main, 50MP ultrawide', frontCamera: '50MP autofocus', batteryMah: 6000,
        chargingWatts: 90, operatingSystem: 'Funtouch OS 15', softwareSupport: 'See manufacturer support page',
        specSourceUrl: 'https://shop.vivo.com/in/product/10301?skuId=19126', lastVerifiedDate: '2026-10-26',
        gamingBenchmark: 72, cameraBenchmark: 89, batteryBenchmark: 91,
        variants: [{ id: 14, productId: 11, ramGb: 8, storageGb: 128, currentPrice: 39999, originalPrice: 39999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://shop.vivo.com/in/product/10301?skuId=19126', priceVerifiedAt: '2026-10-26T00:00:00Z' }],
    },
    {
        id: 12, brand: 'Xiaomi', modelName: 'Redmi 14C 5G', description: 'Affordable 5G phone with a 120Hz display',
        productImageUrl: 'https://i02.appmifile.com/mi-com-product/fly-birds/redmi-14c-5g/pc/af0a6b841823648ac012258d8f94a1d8.jpg',
        processor: 'Snapdragon 4 Gen 2', gpu: 'Adreno GPU', displayType: 'LCD', displaySize: 6.88,
        refreshRate: 120, rearCamera: '50MP main camera', frontCamera: '8MP', batteryMah: 5160,
        chargingWatts: 18, operatingSystem: 'Android 14 with HyperOS', softwareSupport: '2 Android updates + 4 years security updates',
        specSourceUrl: 'https://www.mi.com/in/product/redmi-14c-5g/specs/', lastVerifiedDate: '2026-10-26',
        gamingBenchmark: 48, cameraBenchmark: 59, batteryBenchmark: 70,
        variants: [{ id: 15, productId: 12, ramGb: 4, storageGb: 64, currentPrice: 9499, originalPrice: 12999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://www.mi.com/in/product-list/redmi/', priceVerifiedAt: '2026-10-26T00:00:00Z' }],
    },
    {
        id: 13, brand: 'Xiaomi', modelName: 'Redmi A7', description: 'Entry phone with a large 120Hz screen and 5200mAh battery',
        productImageUrl: 'https://i03.appmifile.com/228_item_in/17/04/2026/0c9a1d032cd77f9d96101c37ad621457.png?height=200&width=200',
        processor: 'Unisoc T7250', gpu: 'Mali-G57', displayType: 'LCD', displaySize: 6.88,
        refreshRate: 120, rearCamera: '13MP main camera', frontCamera: '8MP', batteryMah: 5200,
        chargingWatts: 15, operatingSystem: 'Android 15', softwareSupport: '2 Android updates + 4 years security updates',
        specSourceUrl: 'https://www.mi.com/in/product/redmi-a7/specs/', lastVerifiedDate: '2026-10-26',
        gamingBenchmark: 38, cameraBenchmark: 48, batteryBenchmark: 72,
        variants: [{ id: 16, productId: 13, ramGb: 3, storageGb: 64, currentPrice: 12999, originalPrice: 25999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://www.mi.com/in/product-list/redmi/', priceVerifiedAt: '2026-10-26T00:00:00Z' }],
    },
    {
        id: 14, brand: 'Xiaomi', modelName: 'Redmi A7 Pro 5G', description: '5G entry phone with a 6300mAh battery and smooth display',
        productImageUrl: 'https://i03.appmifile.com/893_item_in/08/06/2026/b15a1aaf707741b16c110d63af9f73ff.png?height=200&width=200',
        processor: 'Unisoc T8300', gpu: 'Mali-G57', displayType: 'LCD', displaySize: 6.9,
        refreshRate: 120, rearCamera: '32MP dual AI camera', frontCamera: '8MP', batteryMah: 6300,
        chargingWatts: 15, operatingSystem: 'Android 16 with HyperOS 3', softwareSupport: '4 Android updates + 6 years security updates',
        specSourceUrl: 'https://www.mi.com/in/product/redmi-a7-pro-5g/', lastVerifiedDate: '2026-10-26',
        gamingBenchmark: 45, cameraBenchmark: 53, batteryBenchmark: 89,
        variants: [{ id: 17, productId: 14, ramGb: 4, storageGb: 64, currentPrice: 14499, originalPrice: 26999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://store.mi.com/in/products/448-0-0-0', priceVerifiedAt: '2026-10-26T00:00:00Z' }],
    },
    {
        id: 15, brand: 'Xiaomi', modelName: 'Redmi 15A 5G', description: 'Large-battery 5G phone for everyday use',
        productImageUrl: 'https://i03.appmifile.com/562_item_in/26/03/2026/2ffc2f516503640c13c1d1eaaf21972a.png?height=200&width=200',
        processor: 'Unisoc T8300', gpu: 'Mali-G57', displayType: 'LCD', displaySize: 6.9,
        refreshRate: 120, rearCamera: '32MP dual AI camera', frontCamera: '8MP', batteryMah: 6300,
        chargingWatts: 15, operatingSystem: 'Android 16 with HyperOS 3', softwareSupport: '4 Android updates + 6 years security updates',
        specSourceUrl: 'https://www.mi.com/in/product/redmi-15a-5g/specs/', lastVerifiedDate: '2026-10-26',
        gamingBenchmark: 48, cameraBenchmark: 56, batteryBenchmark: 90,
        variants: [{ id: 18, productId: 15, ramGb: 4, storageGb: 64, currentPrice: 16499, originalPrice: 27999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://store.mi.com/in/products/448-0-0-0', priceVerifiedAt: '2026-10-26T00:00:00Z' }],
    },
    {
        id: 16, brand: 'Xiaomi', modelName: 'Redmi 15C 5G', description: '5G phone with a 6000mAh battery and 33W charging',
        productImageUrl: 'https://i02.appmifile.com/mi-com-product/fly-birds/redmi-15c-5g/pc/788848e440f22af8cf384fb0309c5b88.jpg',
        processor: 'MediaTek Dimensity 6300', gpu: 'Mali-G57 MC2', displayType: 'LCD', displaySize: 6.9,
        refreshRate: 120, rearCamera: '50MP dual AI camera', frontCamera: '8MP', batteryMah: 6000,
        chargingWatts: 33, operatingSystem: 'Android 15 with HyperOS 2', softwareSupport: '2 Android updates + 4 years security updates',
        specSourceUrl: 'https://www.mi.com/in/product/redmi-15c-5g/specs/', lastVerifiedDate: '2026-10-26',
        gamingBenchmark: 52, cameraBenchmark: 60, batteryBenchmark: 87,
        variants: [{ id: 19, productId: 16, ramGb: 4, storageGb: 128, currentPrice: 16999, originalPrice: 29999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://www.mi.com/in/event/phones/', priceVerifiedAt: '2026-10-26T00:00:00Z' }],
    },
    {
        id: 17, brand: 'Samsung', modelName: 'Galaxy A17 5G', description: 'Long-support 5G phone with an OIS main camera',
        productImageUrl: 'https://galaxy.hu/cdn/shop/files/SM-A176_GalaxyA17_5G_Blue_Front.png?v=1755240841',
        processor: 'Exynos 1330', gpu: 'Mali-G68 MP2', displayType: 'Super AMOLED', displaySize: 6.7,
        refreshRate: 90, rearCamera: '50MP OIS main, 5MP ultrawide, 2MP macro', frontCamera: '13MP', batteryMah: 5000,
        chargingWatts: 25, operatingSystem: 'Android 15 with One UI 7', softwareSupport: '6 Android upgrades + 6 years security updates',
        specSourceUrl: 'https://news.samsung.com/in/samsung-launches-stylish-galaxy-a17-5g-with-ai-innovations-durability-and-ois-enabled-no-shake-camera', lastVerifiedDate: '2026-10-26',
        gamingBenchmark: 57, cameraBenchmark: 76, batteryBenchmark: 78,
        variants: [
            { id: 20, productId: 17, ramGb: 6, storageGb: 128, currentPrice: 18999, originalPrice: 18999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://news.samsung.com/in/samsung-launches-stylish-galaxy-a17-5g-with-ai-innovations-durability-and-ois-enabled-no-shake-camera', priceVerifiedAt: '2026-10-26T00:00:00Z' },
            { id: 21, productId: 17, ramGb: 8, storageGb: 256, currentPrice: 23499, originalPrice: 23499, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://news.samsung.com/in/samsung-launches-stylish-galaxy-a17-5g-with-ai-innovations-durability-and-ois-enabled-no-shake-camera', priceVerifiedAt: '2026-10-26T00:00:00Z' },
        ],
    },
    {
        id: 18, brand: 'Xiaomi', modelName: 'Redmi 15 5G', description: '5G phone focused on battery life and a high-refresh display',
        productImageUrl: 'https://i02.appmifile.com/mi-com-product/fly-birds/redmi-15-5g/specs-pc/92094075283226a65624b7fa073b1d94.png',
        processor: 'Snapdragon 6s Gen 3', gpu: 'Adreno GPU', displayType: 'LCD', displaySize: 6.9,
        refreshRate: 144, rearCamera: '50MP main camera', frontCamera: '8MP', batteryMah: 7000,
        chargingWatts: 33, operatingSystem: 'Android 15 with HyperOS 2', softwareSupport: '2 Android updates + 4 years security updates',
        specSourceUrl: 'https://www.mi.com/in/product/redmi-15-5g/specs/', lastVerifiedDate: '2026-10-26',
        gamingBenchmark: 58, cameraBenchmark: 62, batteryBenchmark: 95,
        variants: [{ id: 22, productId: 18, ramGb: 6, storageGb: 128, currentPrice: 20499, originalPrice: 32999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://www.mi.com/in/product-list/redmi/', priceVerifiedAt: '2026-10-26T00:00:00Z' }],
    },
    {
        id: 19, brand: 'Xiaomi', modelName: 'Redmi Note 14 Pro 5G', description: 'Camera-focused midrange phone with OIS and an AMOLED display',
        productImageUrl: 'https://i02.appmifile.com/mi-com-product/fly-birds/redmi-note-14-pro-5g/pc/specs/7bda9d0db41bea112768a79ad74add1c.png',
        processor: 'MediaTek Dimensity 7300-Ultra', gpu: 'Mali-G615 MC2', displayType: 'AMOLED', displaySize: 6.67,
        refreshRate: 120, rearCamera: '50MP OIS main, 8MP ultrawide, 2MP macro', frontCamera: '20MP', batteryMah: 5500,
        chargingWatts: 45, operatingSystem: 'Android 14 with HyperOS', softwareSupport: '3 Android updates + 4 years security updates',
        specSourceUrl: 'https://www.mi.com/in/product/redmi-note-14-pro-5g/specs/', lastVerifiedDate: '2026-10-26',
        gamingBenchmark: 68, cameraBenchmark: 82, batteryBenchmark: 84,
        variants: [{ id: 23, productId: 19, ramGb: 8, storageGb: 128, currentPrice: 23999, originalPrice: 28999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://www.mi.com/in/product/redmi-note-14-pro-5g/specs/', priceVerifiedAt: '2026-10-26T00:00:00Z' }],
    },
    {
        id: 20, brand: 'Xiaomi', modelName: 'Redmi Note 15 5G', description: '108MP camera and curved AMOLED screen in the midrange',
        productImageUrl: 'https://i03.appmifile.com/287_item_in/31/12/2025/e926857768d71eba61dbaf0337a5992a.png?height=200&width=200',
        processor: 'Snapdragon 6 Gen 3', gpu: 'Adreno GPU', displayType: 'AMOLED', displaySize: 6.77,
        refreshRate: 120, rearCamera: '108MP main, 8MP ultrawide', frontCamera: '20MP', batteryMah: 5520,
        chargingWatts: 45, operatingSystem: 'Android 15 with HyperOS 2', softwareSupport: 'See manufacturer support page',
        specSourceUrl: 'https://www.mi.com/in/product/redmi-note-15-5g/', lastVerifiedDate: '2026-10-26',
        gamingBenchmark: 67, cameraBenchmark: 83, batteryBenchmark: 85,
        variants: [{ id: 24, productId: 20, ramGb: 8, storageGb: 128, currentPrice: 28999, originalPrice: 36999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://www.mi.com/in/store/', priceVerifiedAt: '2026-10-26T00:00:00Z' }],
    },
    {
        id: 21, brand: 'Samsung', modelName: 'Galaxy A27 5G', description: 'Midrange camera phone with OIS, AMOLED screen, and long software support',
        productImageUrl: 'https://img.global.news.samsung.com/in/wp-content/uploads/2026/06/Galaxy-A27-5G-KV.jpg',
        processor: 'Snapdragon 6 Gen 3', gpu: 'Adreno GPU', displayType: 'Super AMOLED', displaySize: 6.7,
        refreshRate: 120, rearCamera: '50MP OIS main, 5MP ultrawide, 2MP macro', frontCamera: '12MP HDR', batteryMah: 5000,
        chargingWatts: 25, operatingSystem: 'Android 16 with One UI', softwareSupport: '6 Android upgrades + 6 years security updates',
        specSourceUrl: 'https://news.samsung.com/in/samsung-galaxy-a27-5g-launches-in-india-at-inr-28999-with-cashback-and-zero-down-payment-emi-schemes', lastVerifiedDate: '2026-10-26',
        gamingBenchmark: 68, cameraBenchmark: 81, batteryBenchmark: 79,
        variants: [{ id: 25, productId: 21, ramGb: 6, storageGb: 128, currentPrice: 28999, originalPrice: 28999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://news.samsung.com/in/samsung-galaxy-a27-5g-launches-in-india-at-inr-28999-with-cashback-and-zero-down-payment-emi-schemes', priceVerifiedAt: '2026-10-26T00:00:00Z' }],
    },
    {
        id: 22, brand: 'iQOO', modelName: '15R', description: 'Performance flagship with a large battery and OIS camera',
        productImageUrl: 'https://exstatic-in.iqoo.com/Oz84QB3Wo0uns8j1/in/1774854242187/cfef96558f945fdcafea647e85f61371.png',
        processor: 'Snapdragon 8 Gen 5', gpu: 'Adreno GPU', displayType: 'AMOLED', displaySize: 6.59,
        refreshRate: 144, rearCamera: '50MP Sony OIS main, 8MP ultrawide', frontCamera: '32MP', batteryMah: 7600,
        chargingWatts: 100, operatingSystem: 'Android 16 with OriginOS 6', softwareSupport: '4 Android updates + 6 years security updates',
        specSourceUrl: 'https://shop.iqoo.com/in/products/phone', lastVerifiedDate: '2026-10-26',
        gamingBenchmark: 97, cameraBenchmark: 86, batteryBenchmark: 98,
        variants: [{ id: 26, productId: 22, ramGb: 12, storageGb: 256, currentPrice: 59999, originalPrice: 77999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://shop.iqoo.com/in/products/phone', priceVerifiedAt: '2026-10-26T00:00:00Z' }],
    },
    {
        id: 23, brand: 'OnePlus', modelName: '13s', description: 'Compact flagship with Snapdragon 8 Elite and optical telephoto camera',
        productImageUrl: 'https://image01-in.oneplus.net/media/202505/22/fe39bc573b7c7c964f6b85088dfcaf8d.png',
        processor: 'Snapdragon 8 Elite', gpu: 'Adreno 830', displayType: 'LTPO AMOLED', displaySize: 6.32,
        refreshRate: 120, rearCamera: '50MP main with OIS, 50MP telephoto with 2x optical zoom', frontCamera: '32MP autofocus', batteryMah: 5850,
        chargingWatts: 80, operatingSystem: 'Android 15 with OxygenOS 15', softwareSupport: 'See manufacturer support page',
        specSourceUrl: 'https://www.oneplus.in/13s', lastVerifiedDate: '2026-10-26',
        gamingBenchmark: 91, cameraBenchmark: 88, batteryBenchmark: 85,
        variants: [{ id: 27, productId: 23, ramGb: 12, storageGb: 256, currentPrice: 54999, originalPrice: 54999, currency: 'INR', availability: 'unknown', priceSourceUrl: 'https://www.oneplus.in/oneplus-easy-upgrades/terms-and-conditions', priceVerifiedAt: '2026-10-26T00:00:00Z' }],
    },
    ...additionalIPhones,
];
export async function POST(request) {
    const body = await request.json().catch(() => null);
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    if (!prompt)
        return NextResponse.json({ message: 'Enter what you need in a phone.' }, { status: 400 });
    if (prompt.length > 1200)
        return NextResponse.json({ message: 'Keep your request under 1,200 characters.' }, { status: 400 });
    const query = prompt.toLowerCase();
    const budgetMatch = query.match(/(?:under|below|less than|up to|upto)\s*[^\d]{0,8}?([\d,]+(?:\.\d+)?)\s*(k|thousand|lakh)?/i);
    let budget = null;
    if (budgetMatch) {
        budget = Number(budgetMatch[1].replaceAll(',', ''));
        if (['k', 'thousand'].includes((budgetMatch[2] ?? '').toLowerCase()))
            budget *= 1000;
        if ((budgetMatch[2] ?? '').toLowerCase() === 'lakh')
            budget *= 100000;
    }
    const brand = products.find(product => query.includes(product.brand.toLowerCase()))?.brand;
    const storageMatch = query.match(/(128|256|512|1024)\s*gb/i);
    const storage = storageMatch ? Number(storageMatch[1]) : 0;
    const ramMatch = query.match(/(4|6|8|12|16|24)\s*gb\s*ram/i);
    const ram = ramMatch ? Number(ramMatch[1]) : 0;
    const gaming = /gaming|game|performance/i.test(query);
    const camera = /camera|photo|photography/i.test(query);
    const battery = /battery|batteries/i.test(query);
    const matches = products.flatMap(product => {
        if (brand && product.brand !== brand)
            return [];
        return product.variants.filter(variant => (budget === null || variant.currentPrice <= budget) &&
            variant.storageGb >= storage && (ram === 0 || (variant.ramGb !== null && variant.ramGb >= ram))).map(variant => {
            let score = 50;
            if (gaming)
                score += product.gamingBenchmark / 2;
            if (camera)
                score += product.cameraBenchmark / 2;
            if (battery)
                score += product.batteryBenchmark / 2;
            score += Math.min(12, variant.storageGb / 64);
            return {
                product: { ...product, variants: undefined },
                variant,
                matchScore: Math.min(99, score),
                explanation: `Eligible at ₹${variant.currentPrice.toLocaleString('en-IN')} for this variant, ranked using the sample catalog's listed specifications.`,
                evidence: [`Price source: ${variant.priceSourceUrl}`, `Specs source: ${product.specSourceUrl}`, `Verified: ${product.lastVerifiedDate}`],
                pros: ['Meets the stated hard constraints'],
                cons: ['Availability is unknown; check the linked sources for current details.'],
            };
        });
    }).sort((a, b) => budget === null
        ? b.matchScore - a.matchScore
        : b.variant.currentPrice - a.variant.currentPrice || b.matchScore - a.matchScore)
        .filter((item, index, ranked) => ranked.findIndex(candidate => candidate.product.id === item.product.id) === index)
        .slice(0, Math.min(3, Math.max(1, Number(body?.maxResults) || 3)))
        .sort((a, b) => b.matchScore - a.matchScore);
    const alternatives = products.flatMap(product => product.variants
        .filter(variant => budget === null || variant.currentPrice <= budget)
        .map(variant => {
        let score = 50;
        if (gaming)
            score += product.gamingBenchmark / 2;
        if (camera)
            score += product.cameraBenchmark / 2;
        if (battery)
            score += product.batteryBenchmark / 2;
        score += Math.min(12, variant.storageGb / 64);
        return {
            product: { ...product, variants: undefined },
            variant,
            matchScore: Math.min(99, score),
            explanation: 'This option fits your budget, but may not meet your other filters.',
            evidence: [`Price source: ${variant.priceSourceUrl}`, `Specs source: ${product.specSourceUrl}`, `Verified: ${product.lastVerifiedDate}`],
            pros: ['Within the requested budget'],
            cons: ['Alternative only; review the remaining filters and availability.'],
        };
    }))
        .sort((a, b) => budget === null
        ? b.matchScore - a.matchScore
        : b.variant.currentPrice - a.variant.currentPrice || b.matchScore - a.matchScore)
        .slice(0, 3)
        .sort((a, b) => b.matchScore - a.matchScore);
    return NextResponse.json({
        interpretation: 'Your constraints were applied to the local sample catalog before ranking.',
        recommendations: matches,
        alternatives: matches.length ? [] : alternatives,
        warnings: matches.length
            ? ['Local sample catalog only. Prices and availability may change; verify with the linked retailer before purchasing.']
            : alternatives.length
                ? ['No sample catalog variant meets every filter. These alternatives are within your budget but may relax your brand, storage, or RAM preferences.']
                : ['No sample catalog variant is within this budget. Try increasing the budget or changing your request.'],
    });
}

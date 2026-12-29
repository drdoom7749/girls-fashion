import type { ProductGalleryFrame } from '../types/store';

// Verified local studio asset registry (all bundled into dist/src/assets/images)
export const MEDIA_ASSETS = {
  // Campaign & Editorial
  heroCampaign: '/src/assets/images/hero_glamora_campaign_1798515303722.jpg',
  // Western Wear Models
  westernSlipBlazer: '/src/assets/images/fashion_western_dress_1798515305542.jpg',
  ivoryBlazerModel: '/src/assets/images/prod_ivory_blazer_model_1798516592122.jpg',
  lilacBodyconModel: '/src/assets/images/prod_lilac_bodycon_model_1798516590633.jpg',
  casualTopTrousers: '/src/assets/images/model_casual_crop_top_jeans_1798516261677.jpg',
  // Ethnic Wear Models
  ethnicOrganzaKurta: '/src/assets/images/fashion_ethnic_couture_1798515305021.jpg',
  blushAnarkaliModel: '/src/assets/images/prod_blush_anarkali_model_1798516592434.jpg',
  ivoryShararaModel: '/src/assets/images/prod_ivory_sharara_model_1798516592666.jpg',
  ethnicOrganzaSaree: '/src/assets/images/model_saree_organza_studio_1798516258660.jpg',
  // Makeup Product & Model Application
  makeupPackaging: '/src/assets/images/beauty_makeup_luxe_1798515305115.jpg',
  makeupLipstickModel: '/src/assets/images/model_makeup_lipstick_apply_1798516258292.jpg',
  eyeshadowBlushModel: '/src/assets/images/prod_eyeshadow_blush_model_1798516593383.jpg',
  // Skincare & Haircare Product & Model Application
  skincarePackaging: '/src/assets/images/beauty_skincare_glow_1798515305234.jpg',
  skincareSerumModel: '/src/assets/images/model_skincare_serum_apply_1798516258270.jpg',
  haircareSatinModel: '/src/assets/images/prod_haircare_satin_model_1798516594467.jpg',
  // Accessories & Footwear Product & Model Lifestyle
  accessoriesStillLife: '/src/assets/images/accessories_bag_heels_1798515307708.jpg',
  accessoriesCafeModel: '/src/assets/images/model_accessories_hoops_bag_1798516258842.jpg',
  footwearWalkingModel: '/src/assets/images/model_footwear_block_heels_1798516258758.jpg',
} as const;

export interface ProductMediaEntry {
  productId: string;
  mainImage: string;
  imageFocus?: string;
  galleryFrames: ProductGalleryFrame[];
  imageSource: string;
  imageLicense: string;
}

const DEFAULT_STUDIO_SOURCE = 'GLAMORA Internal Studio Preview';
const DEFAULT_STUDIO_LICENSE =
  'Synthetic studio preview asset — replace with licensed brand photography via Admin Media Library before commercial launch.';

export const PRODUCT_IMAGE_DATABASE: Record<string, ProductMediaEntry> = {
  // WESTERN WEAR
  prod_blush_satin_midi: {
    productId: 'prod_blush_satin_midi',
    mainImage: MEDIA_ASSETS.westernSlipBlazer,
    imageFocus: 'object-[50%_15%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.westernSlipBlazer,
        angle: 'Front View · Model',
        alt: 'Model wearing Blush Satin Slip Midi Dress styled with ivory blazer',
        style: 'Studio',
        objectPosition: 'object-[50%_15%]',
      },
      {
        url: MEDIA_ASSETS.heroCampaign,
        angle: 'Editorial Campaign',
        alt: 'Blush pink tailored palette campaign in Parisian loft',
        style: 'Editorial',
        objectPosition: 'object-[76%_25%]',
      },
      {
        url: MEDIA_ASSETS.accessoriesCafeModel,
        angle: 'Lifestyle Pairing',
        alt: 'Styled with sculpted gold hoops and blush mini crossbody bag',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_20%]',
      },
      {
        url: MEDIA_ASSETS.footwearWalkingModel,
        angle: 'Styled Footwear Detail',
        alt: 'Paired with minimalist warm nude strappy block heels',
        style: 'Close-up',
        objectPosition: 'object-center',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_ivory_tailored_blazer: {
    productId: 'prod_ivory_tailored_blazer',
    mainImage: MEDIA_ASSETS.ivoryBlazerModel,
    imageFocus: 'object-[50%_12%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.ivoryBlazerModel,
        angle: 'Front View · Editorial',
        alt: 'Model wearing tailored ivory linen blazer over white top and beige trousers in sunlit gallery',
        style: 'Editorial',
        objectPosition: 'object-[50%_12%]',
      },
      {
        url: MEDIA_ASSETS.westernSlipBlazer,
        angle: 'Layered Styling',
        alt: 'Ivory linen blazer layered over blush satin slip midi dress',
        style: 'Studio',
        objectPosition: 'object-[50%_15%]',
      },
      {
        url: MEDIA_ASSETS.casualTopTrousers,
        angle: 'Daytime Separation',
        alt: 'Complementary ivory and beige linen tailoring in natural light',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_15%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_plum_velvet_coord: {
    productId: 'prod_plum_velvet_coord',
    mainImage: MEDIA_ASSETS.heroCampaign,
    imageFocus: 'object-[64%_20%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.heroCampaign,
        angle: 'Full Look · Editorial',
        alt: 'Model wearing dark plum velvet tailored suiting co-ord set',
        style: 'Editorial',
        objectPosition: 'object-[64%_20%]',
      },
      {
        url: MEDIA_ASSETS.makeupLipstickModel,
        angle: 'Paired Beauty Shade',
        alt: 'Matched with rosewood velvet matte lip color',
        style: 'Close-up',
        objectPosition: 'object-[50%_20%]',
      },
      {
        url: MEDIA_ASSETS.accessoriesStillLife,
        angle: 'Accessory Pairing',
        alt: 'Styled with sculpted hoops and structured mini bag',
        style: 'Packaging',
        objectPosition: 'object-center',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_rose_suit_coord: {
    productId: 'prod_rose_suit_coord',
    mainImage: MEDIA_ASSETS.ivoryBlazerModel,
    imageFocus: 'object-[50%_25%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.ivoryBlazerModel,
        angle: 'Tailored Silhouette',
        alt: 'Structured relaxed blazer and wide-leg trouser suiting look in natural daylight',
        style: 'Editorial',
        objectPosition: 'object-[50%_22%]',
      },
      {
        url: MEDIA_ASSETS.heroCampaign,
        angle: 'Monochrome Campaign',
        alt: 'Dusty rose monochrome blazer and tailored trousers in studio loft',
        style: 'Editorial',
        objectPosition: 'object-[78%_20%]',
      },
      {
        url: MEDIA_ASSETS.accessoriesCafeModel,
        angle: 'Cafe Lifestyle Pairing',
        alt: 'Paired with blush mini crossbody and gold hoops',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_25%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_cloud_ribbed_top: {
    productId: 'prod_cloud_ribbed_top',
    mainImage: MEDIA_ASSETS.casualTopTrousers,
    imageFocus: 'object-[50%_15%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.casualTopTrousers,
        angle: 'Front View · Lifestyle',
        alt: 'Model wearing Cloud Soft Ribbed Knit Top tucked into wide-leg linen trousers',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_15%]',
      },
      {
        url: MEDIA_ASSETS.accessoriesCafeModel,
        angle: 'Daytime Styling',
        alt: 'Natural daylight knit and linen styling inspiration',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_20%]',
      },
      {
        url: MEDIA_ASSETS.footwearWalkingModel,
        angle: 'Trouser Hem & Sandal Detail',
        alt: 'Paired with cream linen hem and warm nude sandals',
        style: 'Close-up',
        objectPosition: 'object-center',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_wide_leg_linen_pants: {
    productId: 'prod_wide_leg_linen_pants',
    mainImage: MEDIA_ASSETS.casualTopTrousers,
    imageFocus: 'object-[50%_55%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.casualTopTrousers,
        angle: 'Full-Length · Lifestyle',
        alt: 'High-rise oat beige wide-leg linen trousers worn outdoors',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_45%]',
      },
      {
        url: MEDIA_ASSETS.footwearWalkingModel,
        angle: 'Lower Leg & Hem Detail',
        alt: 'Close-up of linen trouser drape in motion with nude block heels',
        style: 'Close-up',
        objectPosition: 'object-center',
      },
      {
        url: MEDIA_ASSETS.ivoryBlazerModel,
        angle: 'Office Suiting Pairing',
        alt: 'Paired with relaxed ivory linen tailored blazer',
        style: 'Editorial',
        objectPosition: 'object-[50%_35%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_satin_sleep_set: {
    productId: 'prod_satin_sleep_set',
    mainImage: MEDIA_ASSETS.westernSlipBlazer,
    imageFocus: 'object-[50%_42%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.westernSlipBlazer,
        angle: 'Satin Drape Reference',
        alt: 'Fluid blush satin fabric texture and drape',
        style: 'Studio',
        objectPosition: 'object-[50%_38%]',
      },
      {
        url: MEDIA_ASSETS.skincareSerumModel,
        angle: 'Evening Ritual Mood',
        alt: 'Paired with calming rose skincare routine',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_20%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_lilac_bodycon_dress: {
    productId: 'prod_lilac_bodycon_dress',
    mainImage: MEDIA_ASSETS.lilacBodyconModel,
    imageFocus: 'object-[50%_12%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.lilacBodyconModel,
        angle: 'Front View · Studio',
        alt: 'Model wearing lilac draped ruched bodycon mini dress with sweetheart neckline',
        style: 'Studio',
        objectPosition: 'object-[50%_12%]',
      },
      {
        url: MEDIA_ASSETS.eyeshadowBlushModel,
        angle: 'Party Beauty Pairing',
        alt: 'Dusty rose and plum eyeshadow pairing for evening styling',
        style: 'Close-up',
        objectPosition: 'object-[50%_18%]',
      },
      {
        url: MEDIA_ASSETS.footwearWalkingModel,
        angle: 'Paired Strappy Heels',
        alt: 'Minimalist warm nude strappy block heels on stone steps',
        style: 'Lifestyle',
        objectPosition: 'object-center',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  // ETHNIC WEAR
  prod_lavender_organza_kurta: {
    productId: 'prod_lavender_organza_kurta',
    mainImage: MEDIA_ASSETS.ethnicOrganzaKurta,
    imageFocus: 'object-[50%_15%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.ethnicOrganzaKurta,
        angle: 'Full Look · Editorial',
        alt: 'Model wearing pastel lavender embroidered organza kurta set with sheer dupatta',
        style: 'Editorial',
        objectPosition: 'object-[50%_15%]',
      },
      {
        url: MEDIA_ASSETS.ethnicOrganzaSaree,
        angle: 'Organza Embroidery Tone',
        alt: 'Matching blush-lavender zari border craft study',
        style: 'Studio',
        objectPosition: 'object-[50%_20%]',
      },
      {
        url: MEDIA_ASSETS.skincareSerumModel,
        angle: 'Festive Skin Prep',
        alt: 'Paired with dewy rose glow serum before festive wear',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_20%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_blush_anarkali_suit: {
    productId: 'prod_blush_anarkali_suit',
    mainImage: MEDIA_ASSETS.blushAnarkaliModel,
    imageFocus: 'object-[50%_12%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.blushAnarkaliModel,
        angle: 'Full Look · Editorial',
        alt: 'Model wearing blush pink Chanderi silk Anarkali suit with rose-gold gota hem and organza dupatta',
        style: 'Editorial',
        objectPosition: 'object-[50%_12%]',
      },
      {
        url: MEDIA_ASSETS.ethnicOrganzaKurta,
        angle: 'Window-Light Embroidery',
        alt: 'Pastel festive ethnic ensemble photographed in natural window light',
        style: 'Editorial',
        objectPosition: 'object-[50%_20%]',
      },
      {
        url: MEDIA_ASSETS.ethnicOrganzaSaree,
        angle: 'Border Craft Study',
        alt: 'Scalloped zari embroidery detail on sheer pastel weave',
        style: 'Studio',
        objectPosition: 'object-[50%_25%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_ivory_sharara_set: {
    productId: 'prod_ivory_sharara_set',
    mainImage: MEDIA_ASSETS.ivoryShararaModel,
    imageFocus: 'object-[50%_12%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.ivoryShararaModel,
        angle: 'Courtyard Look · Editorial',
        alt: 'Model wearing pearl ivory festive sharara set with delicate embroidery in sunlit sandstone courtyard',
        style: 'Editorial',
        objectPosition: 'object-[50%_12%]',
      },
      {
        url: MEDIA_ASSETS.blushAnarkaliModel,
        angle: 'Festive Collection Mood',
        alt: 'Pastel festive organza drape and gota trim detailing',
        style: 'Editorial',
        objectPosition: 'object-[50%_18%]',
      },
      {
        url: MEDIA_ASSETS.ethnicOrganzaSaree,
        angle: 'Zari Weave Tone',
        alt: 'Complementary pearl and blush zari festive finish',
        style: 'Studio',
        objectPosition: 'object-[50%_20%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_pastel_saree: {
    productId: 'prod_pastel_saree',
    mainImage: MEDIA_ASSETS.ethnicOrganzaSaree,
    imageFocus: 'object-[50%_12%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.ethnicOrganzaSaree,
        angle: 'Front Drape · Studio',
        alt: 'Fashion model wearing pastel blush-lavender organza floral saree',
        style: 'Studio',
        objectPosition: 'object-[50%_12%]',
      },
      {
        url: MEDIA_ASSETS.ethnicOrganzaKurta,
        angle: 'Festive Palette Study',
        alt: 'Complementary pastel lavender zari festive styling',
        style: 'Editorial',
        objectPosition: 'object-[50%_20%]',
      },
      {
        url: MEDIA_ASSETS.footwearWalkingModel,
        angle: 'Footwear Pairing',
        alt: 'Natural nude block heels paired with pastel drape',
        style: 'Close-up',
        objectPosition: 'object-center',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_everyday_chikankari_kurti: {
    productId: 'prod_everyday_chikankari_kurti',
    mainImage: MEDIA_ASSETS.ivoryShararaModel,
    imageFocus: 'object-[50%_24%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.ivoryShararaModel,
        angle: 'Daylight Embroidery Detail',
        alt: 'Close-up of airy ivory embroidered festive kurti in courtyard daylight',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_24%]',
      },
      {
        url: MEDIA_ASSETS.casualTopTrousers,
        angle: 'Casual Pairing Mood',
        alt: 'Natural daylight casual styling inspiration',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_20%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  // MAKEUP
  prod_velvet_lipstick_duo: {
    productId: 'prod_velvet_lipstick_duo',
    mainImage: MEDIA_ASSETS.makeupLipstickModel,
    imageFocus: 'object-[50%_20%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.makeupLipstickModel,
        angle: 'Model Applying Shade',
        alt: 'Close-up beauty photo of model applying rosewood velvet matte lipstick',
        style: 'Close-up',
        objectPosition: 'object-[50%_20%]',
      },
      {
        url: MEDIA_ASSETS.makeupPackaging,
        angle: 'Product Packaging · Studio',
        alt: 'Velvet Rosewood and Deep Plum rose-gold lipstick tubes on travertine',
        style: 'Packaging',
        objectPosition: 'object-center',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_glass_foundation: {
    productId: 'prod_glass_foundation',
    mainImage: MEDIA_ASSETS.makeupPackaging,
    imageFocus: 'object-[22%_50%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.makeupPackaging,
        angle: 'Frosted Bottle · Packaging',
        alt: 'Sleek frosted glass liquid serum foundation on travertine stone',
        style: 'Packaging',
        objectPosition: 'object-[22%_50%]',
      },
      {
        url: MEDIA_ASSETS.makeupLipstickModel,
        angle: 'Skin Finish on Model',
        alt: 'Natural skin texture showcasing luminous satin-matte base finish',
        style: 'Close-up',
        objectPosition: 'object-[50%_25%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_silk_blush_compact: {
    productId: 'prod_silk_blush_compact',
    mainImage: MEDIA_ASSETS.makeupPackaging,
    imageFocus: 'object-[85%_60%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.makeupPackaging,
        angle: 'Compact · Studio',
        alt: 'Soft-touch blush powder compact on pale limestone',
        style: 'Packaging',
        objectPosition: 'object-[82%_55%]',
      },
      {
        url: MEDIA_ASSETS.eyeshadowBlushModel,
        angle: 'On-Skin Cheek Flush',
        alt: 'Close-up model wearing ballet pink satin blush across cheekbones',
        style: 'Close-up',
        objectPosition: 'object-[50%_28%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_plum_eyeshadow_palette: {
    productId: 'prod_plum_eyeshadow_palette',
    mainImage: MEDIA_ASSETS.eyeshadowBlushModel,
    imageFocus: 'object-[50%_18%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.eyeshadowBlushModel,
        angle: 'Eye Look · Close-up',
        alt: 'Close-up beauty model wearing dusty rose and deep plum eyeshadow palette',
        style: 'Close-up',
        objectPosition: 'object-[50%_18%]',
      },
      {
        url: MEDIA_ASSETS.makeupPackaging,
        angle: 'Rose & Plum Color Story',
        alt: 'Deep plum and velvet rosewood pigment studio arrangement',
        style: 'Packaging',
        objectPosition: 'object-[58%_45%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_glossy_lip_tint: {
    productId: 'prod_glossy_lip_tint',
    mainImage: MEDIA_ASSETS.makeupLipstickModel,
    imageFocus: 'object-[50%_40%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.makeupLipstickModel,
        angle: 'Lip Texture · Close-up',
        alt: 'Model demonstrating smooth rosewood lip pigment application',
        style: 'Close-up',
        objectPosition: 'object-[50%_38%]',
      },
      {
        url: MEDIA_ASSETS.eyeshadowBlushModel,
        angle: 'Soft Dewy Beauty Pairing',
        alt: 'Sheer rose makeup harmony in natural daylight',
        style: 'Close-up',
        objectPosition: 'object-[50%_25%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  // SKINCARE
  prod_rose_glow_serum: {
    productId: 'prod_rose_glow_serum',
    mainImage: MEDIA_ASSETS.skincareSerumModel,
    imageFocus: 'object-[50%_20%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.skincareSerumModel,
        angle: 'Model Applying Serum',
        alt: 'Young woman applying rose facial serum from frosted glass dropper',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_20%]',
      },
      {
        url: MEDIA_ASSETS.skincarePackaging,
        angle: 'Dropper Bottle · Studio',
        alt: 'Frosted blush glass serum bottle with rose petals toner on travertine',
        style: 'Packaging',
        objectPosition: 'object-[40%_50%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_rosewater_toner: {
    productId: 'prod_rosewater_toner',
    mainImage: MEDIA_ASSETS.skincarePackaging,
    imageFocus: 'object-[52%_45%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.skincarePackaging,
        angle: 'Petal Bottle · Packaging',
        alt: 'Translucent botanical rose petal toner bottle in morning sunlight',
        style: 'Packaging',
        objectPosition: 'object-[52%_45%]',
      },
      {
        url: MEDIA_ASSETS.skincareSerumModel,
        angle: 'Dewy Skin Routine',
        alt: 'Natural unretouched morning skincare application',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_20%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_barrier_cream: {
    productId: 'prod_barrier_cream',
    mainImage: MEDIA_ASSETS.skincarePackaging,
    imageFocus: 'object-[70%_60%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.skincarePackaging,
        angle: 'Ceramic Jar · Studio',
        alt: 'Minimalist ceramic cloud moisturizer jar on honed stone',
        style: 'Packaging',
        objectPosition: 'object-[70%_60%]',
      },
      {
        url: MEDIA_ASSETS.skincareSerumModel,
        angle: 'Natural Glow Finish',
        alt: 'Model showing hydrated unretouched skin texture',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_20%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_invisible_spf50: {
    productId: 'prod_invisible_spf50',
    mainImage: MEDIA_ASSETS.skincareSerumModel,
    imageFocus: 'object-[50%_28%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.skincareSerumModel,
        angle: 'Morning Application',
        alt: 'Zero white-cast luminous skin prep in natural window light',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_28%]',
      },
      {
        url: MEDIA_ASSETS.skincarePackaging,
        angle: 'Skincare Studio Trio',
        alt: 'Minimalist botanical skincare packaging on travertine',
        style: 'Packaging',
        objectPosition: 'object-center',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  // HAIRCARE
  prod_silk_hair_serum: {
    productId: 'prod_silk_hair_serum',
    mainImage: MEDIA_ASSETS.haircareSatinModel,
    imageFocus: 'object-[50%_15%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.haircareSatinModel,
        angle: 'Model Hair Shine · Lifestyle',
        alt: 'Woman with glossy dark brown waves in sunlit bathroom holding glass hair oil bottle',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_15%]',
      },
      {
        url: MEDIA_ASSETS.skincarePackaging,
        angle: 'Glass Dropper · Packaging',
        alt: 'Botanical glass serum dropper bottle photographed in sunlight',
        style: 'Packaging',
        objectPosition: 'object-[38%_55%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_rose_hair_mask: {
    productId: 'prod_rose_hair_mask',
    mainImage: MEDIA_ASSETS.skincarePackaging,
    imageFocus: 'object-[68%_65%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.skincarePackaging,
        angle: 'Ceramic Jar · Packaging',
        alt: 'Cream repair mask ceramic jar on travertine pedestal',
        style: 'Packaging',
        objectPosition: 'object-[68%_65%]',
      },
      {
        url: MEDIA_ASSETS.haircareSatinModel,
        angle: 'Mirror-Gloss Hair Result',
        alt: 'Smooth healthy dark waves after botanical oil and mask ritual',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_20%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  // ACCESSORIES
  prod_blush_mini_crossbody: {
    productId: 'prod_blush_mini_crossbody',
    mainImage: MEDIA_ASSETS.accessoriesCafeModel,
    imageFocus: 'object-[40%_65%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.accessoriesCafeModel,
        angle: 'Model Holding Bag · Cafe',
        alt: 'Woman at cafe terrace holding blush leather mini crossbody bag',
        style: 'Lifestyle',
        objectPosition: 'object-[40%_60%]',
      },
      {
        url: MEDIA_ASSETS.accessoriesStillLife,
        angle: 'Studio Product View',
        alt: 'Structured blush mini bag with brushed rose-gold clasp on limestone',
        style: 'Packaging',
        objectPosition: 'object-[40%_45%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_rose_gold_hoops: {
    productId: 'prod_rose_gold_hoops',
    mainImage: MEDIA_ASSETS.accessoriesStillLife,
    imageFocus: 'object-[22%_72%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.accessoriesStillLife,
        angle: 'Studio Close-up',
        alt: 'Sculpted molten gold hoop earrings resting on pale stone',
        style: 'Close-up',
        objectPosition: 'object-[22%_72%]',
      },
      {
        url: MEDIA_ASSETS.accessoriesCafeModel,
        angle: 'Worn by Model · Cafe',
        alt: 'Sculpted gold hoop earrings worn by model at outdoor cafe',
        style: 'Lifestyle',
        objectPosition: 'object-[56%_36%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_pearl_claw_clip: {
    productId: 'prod_pearl_claw_clip',
    mainImage: MEDIA_ASSETS.accessoriesCafeModel,
    imageFocus: 'object-[64%_28%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.accessoriesCafeModel,
        angle: 'In-Hair Lifestyle View',
        alt: 'Pearl acetate claw clip securing half-up wavy hair',
        style: 'Lifestyle',
        objectPosition: 'object-[64%_28%]',
      },
      {
        url: MEDIA_ASSETS.accessoriesStillLife,
        angle: 'Product Close-up',
        alt: 'Marbled mother-of-pearl claw clip with gold spring hinge',
        style: 'Packaging',
        objectPosition: 'object-[50%_75%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  // FOOTWEAR
  prod_nude_block_heels: {
    productId: 'prod_nude_block_heels',
    mainImage: MEDIA_ASSETS.footwearWalkingModel,
    imageFocus: 'object-center',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.footwearWalkingModel,
        angle: 'On-Foot · Street Style',
        alt: 'Woman walking down travertine steps in nude strappy block-heel sandals',
        style: 'Lifestyle',
        objectPosition: 'object-center',
      },
      {
        url: MEDIA_ASSETS.accessoriesStillLife,
        angle: 'Studio Heel Angle',
        alt: 'Strappy nude block-heel sandals photographed cleanly on limestone',
        style: 'Packaging',
        objectPosition: 'object-[85%_55%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_ivory_pointed_pumps: {
    productId: 'prod_ivory_pointed_pumps',
    mainImage: MEDIA_ASSETS.accessoriesStillLife,
    imageFocus: 'object-[85%_55%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.accessoriesStillLife,
        angle: 'Studio Footwear Angle',
        alt: 'Minimalist ivory heeled footwear arranged cleanly on pale stone',
        style: 'Packaging',
        objectPosition: 'object-[85%_55%]',
      },
      {
        url: MEDIA_ASSETS.heroCampaign,
        angle: 'Full Outfit Pairing',
        alt: 'Ivory pointed heels styled with blush tailored trousers',
        style: 'Editorial',
        objectPosition: 'object-[78%_78%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_pearl_ethnic_juttis: {
    productId: 'prod_pearl_ethnic_juttis',
    mainImage: MEDIA_ASSETS.blushAnarkaliModel,
    imageFocus: 'object-[50%_82%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.blushAnarkaliModel,
        angle: 'Styled with Anarkali',
        alt: 'Festive blush ethnic footwear paired with gota-hem Chanderi Anarkali',
        style: 'Editorial',
        objectPosition: 'object-[50%_80%]',
      },
      {
        url: MEDIA_ASSETS.ethnicOrganzaKurta,
        angle: 'Styled with Kurta Set',
        alt: 'Embroidered pastel ethnic flats paired with organza palazzo',
        style: 'Editorial',
        objectPosition: 'object-[54%_80%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  // GIFT SETS & BEAUTY COMBOS
  prod_glow_ritual_box: {
    productId: 'prod_glow_ritual_box',
    mainImage: MEDIA_ASSETS.skincarePackaging,
    imageFocus: 'object-center',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.skincarePackaging,
        angle: 'Complete 3-Piece Set',
        alt: 'Damask rose serum, petal toner, and ceramic moisturizer trio',
        style: 'Packaging',
        objectPosition: 'object-center',
      },
      {
        url: MEDIA_ASSETS.skincareSerumModel,
        angle: 'Ritual in Action',
        alt: 'Model applying rose facial serum in morning light',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_20%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_signature_makeup_combo: {
    productId: 'prod_signature_makeup_combo',
    mainImage: MEDIA_ASSETS.makeupPackaging,
    imageFocus: 'object-center',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.makeupPackaging,
        angle: 'Complete 4-Piece Kit',
        alt: 'Velvet lipsticks, frosted glass foundation, and blush compact kit',
        style: 'Packaging',
        objectPosition: 'object-center',
      },
      {
        url: MEDIA_ASSETS.eyeshadowBlushModel,
        angle: 'Look Demonstrated on Model',
        alt: 'Close-up natural beauty look created with the Velvet Rose & Plum kit',
        style: 'Close-up',
        objectPosition: 'object-[50%_20%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },
};

export function getProductMedia(productId: string, fallbackUrl: string): ProductMediaEntry {
  const found = PRODUCT_IMAGE_DATABASE[productId];
  if (found) return found;
  return {
    productId,
    mainImage: fallbackUrl,
    imageFocus: 'object-top',
    galleryFrames: [
      {
        url: fallbackUrl,
        angle: 'Primary View',
        alt: productId,
        style: 'Studio',
        objectPosition: 'object-top',
      },
    ],
    imageSource: 'Admin Uploaded Asset',
    imageLicense: 'Verify licensing rights prior to commercial publication.',
  };
}

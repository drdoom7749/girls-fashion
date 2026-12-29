import type { ProductGalleryFrame } from '../types/store';

// Verified local studio asset registry (all bundled into dist/src/assets/images)
export const MEDIA_ASSETS = {
  // Campaign & Editorial
  heroCampaign: '/src/assets/images/hero_glamora_editorial_v2_1798519807446.jpg',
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
  // Dedicated Unique Product Photography (18 additional shoots)
  plumVelvetCoord: '/src/assets/images/prod_plum_velvet_coord_1798519099947.jpg',
  roseSuitCoord: '/src/assets/images/prod_rose_suit_coord_1798519098521.jpg',
  wideLegLinen: '/src/assets/images/prod_wide_leg_linen_1798519100581.jpg',
  satinSleepSet: '/src/assets/images/prod_satin_sleep_set_1798519100683.jpg',
  chikankariKurti: '/src/assets/images/prod_chikankari_kurti_1798519101328.jpg',
  pearlJuttis: '/src/assets/images/prod_pearl_juttis_1798519101507.jpg',
  glassFoundation: '/src/assets/images/prod_glass_foundation_1798519114792.jpg',
  silkBlush: '/src/assets/images/prod_silk_blush_1798519116330.jpg',
  glossyLipTint: '/src/assets/images/prod_glossy_lip_tint_1798519115483.jpg',
  rosewaterToner: '/src/assets/images/prod_rosewater_toner_1798519115993.jpg',
  barrierCream: '/src/assets/images/prod_barrier_cream_1798519117538.jpg',
  invisibleSpf: '/src/assets/images/prod_invisible_spf_1798519116913.jpg',
  roseHairMask: '/src/assets/images/prod_rose_hair_mask_1798519132237.jpg',
  roseGoldHoops: '/src/assets/images/prod_rose_gold_hoops_1798519130392.jpg',
  pearlClawClip: '/src/assets/images/prod_pearl_claw_clip_1798519132209.jpg',
  ivoryPumps: '/src/assets/images/prod_ivory_pumps_1798519133786.jpg',
  glowRitualBox: '/src/assets/images/prod_glow_ritual_box_1798519132976.jpg',
  makeupCombo: '/src/assets/images/prod_makeup_combo_1798519133042.jpg',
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
    mainImage: MEDIA_ASSETS.plumVelvetCoord,
    imageFocus: 'object-[50%_12%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.plumVelvetCoord,
        angle: 'Full Look · Editorial',
        alt: 'Model wearing dark plum velvet tailored suiting co-ord set in sunlit loft',
        style: 'Editorial',
        objectPosition: 'object-[50%_12%]',
      },
      {
        url: MEDIA_ASSETS.heroCampaign,
        angle: 'Campaign Mood',
        alt: 'Parisian loft campaign styling for evening tailoring',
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
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_rose_suit_coord: {
    productId: 'prod_rose_suit_coord',
    mainImage: MEDIA_ASSETS.roseSuitCoord,
    imageFocus: 'object-[50%_12%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.roseSuitCoord,
        angle: 'Full Suit · Studio',
        alt: 'Model wearing dusty rose tailored crepe blazer and matching straight ankle trousers',
        style: 'Studio',
        objectPosition: 'object-[50%_12%]',
      },
      {
        url: MEDIA_ASSETS.ivoryBlazerModel,
        angle: 'Tailored Silhouette Study',
        alt: 'Structured relaxed blazer and wide-leg trouser suiting look in natural daylight',
        style: 'Editorial',
        objectPosition: 'object-[50%_22%]',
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
    mainImage: MEDIA_ASSETS.wideLegLinen,
    imageFocus: 'object-[50%_18%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.wideLegLinen,
        angle: 'Full-Length · Lifestyle',
        alt: 'Pleated high-rise oat beige wide-leg linen trousers worn outside sunlit cafe',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_18%]',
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
    mainImage: MEDIA_ASSETS.satinSleepSet,
    imageFocus: 'object-[50%_20%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.satinSleepSet,
        angle: 'Morning Lounge · Lifestyle',
        alt: 'Model wearing piped blush pink satin pajama shirt and drawstring trousers by sunlit window',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_20%]',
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
    mainImage: MEDIA_ASSETS.chikankariKurti,
    imageFocus: 'object-[50%_12%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.chikankariKurti,
        angle: 'Front View · Courtyard',
        alt: 'Model wearing pastel pink cotton Lucknowi chikankari straight kurti with white palazzos',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_12%]',
      },
      {
        url: MEDIA_ASSETS.ivoryShararaModel,
        angle: 'Embroidery Craft Tone',
        alt: 'Complementary ivory festive embroidery in natural daylight',
        style: 'Editorial',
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
    mainImage: MEDIA_ASSETS.glassFoundation,
    imageFocus: 'object-center',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.glassFoundation,
        angle: 'Shade Swatches · Studio',
        alt: 'Frosted glass liquid serum foundation beside three natural shade swatches on travertine',
        style: 'Packaging',
        objectPosition: 'object-center',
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
    mainImage: MEDIA_ASSETS.silkBlush,
    imageFocus: 'object-[50%_20%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.silkBlush,
        angle: 'Model Applying Blush',
        alt: 'Young woman dusting ballet pink satin powder blush onto cheek beside open compact',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_20%]',
      },
      {
        url: MEDIA_ASSETS.makeupCombo,
        angle: 'Compact Close-up',
        alt: 'Ballet pink satin blush compact with rose-gold lipstick edit',
        style: 'Packaging',
        objectPosition: 'object-[30%_70%]',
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
    mainImage: MEDIA_ASSETS.glossyLipTint,
    imageFocus: 'object-[50%_28%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.glossyLipTint,
        angle: 'Applying Peptide Gloss',
        alt: 'Close-up model applying sheer rose-tinted glossy peptide lip oil with doe-foot applicator',
        style: 'Close-up',
        objectPosition: 'object-[50%_28%]',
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
    mainImage: MEDIA_ASSETS.rosewaterToner,
    imageFocus: 'object-center',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.rosewaterToner,
        angle: 'Petal Bottle · Packaging',
        alt: 'Translucent glass botanical rose petal toner bottle on sunlit wet travertine',
        style: 'Packaging',
        objectPosition: 'object-center',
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
    mainImage: MEDIA_ASSETS.barrierCream,
    imageFocus: 'object-center',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.barrierCream,
        angle: 'Whipped Texture · Studio',
        alt: 'Open matte ivory ceramic moisturizer jar showing silky whipped cloud cream texture',
        style: 'Packaging',
        objectPosition: 'object-center',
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
    mainImage: MEDIA_ASSETS.invisibleSpf,
    imageFocus: 'object-[50%_18%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.invisibleSpf,
        angle: 'Model Applying SPF',
        alt: 'Young woman applying translucent gel-cream SPF 50 sunscreen in bright morning window light',
        style: 'Lifestyle',
        objectPosition: 'object-[50%_18%]',
      },
      {
        url: MEDIA_ASSETS.glowRitualBox,
        angle: 'Skincare Studio Trio',
        alt: 'Minimalist botanical skincare set in blush linen box',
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
    mainImage: MEDIA_ASSETS.roseHairMask,
    imageFocus: 'object-center',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.roseHairMask,
        angle: 'Mask Texture · Spa',
        alt: 'Blush-pink jar of silky cream rose protein hair mask beside rose petals and wooden comb',
        style: 'Packaging',
        objectPosition: 'object-center',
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
    mainImage: MEDIA_ASSETS.roseGoldHoops,
    imageFocus: 'object-[55%_42%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.roseGoldHoops,
        angle: 'Worn by Model · Close-up',
        alt: 'Model in sunlit profile wearing sculpted molten 18k gold hoop earrings',
        style: 'Close-up',
        objectPosition: 'object-[55%_42%]',
      },
      {
        url: MEDIA_ASSETS.accessoriesStillLife,
        angle: 'Studio Still Life',
        alt: 'Sculpted molten gold hoop earrings resting on pale stone',
        style: 'Packaging',
        objectPosition: 'object-[22%_72%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_pearl_claw_clip: {
    productId: 'prod_pearl_claw_clip',
    mainImage: MEDIA_ASSETS.pearlClawClip,
    imageFocus: 'object-[62%_35%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.pearlClawClip,
        angle: 'In-Hair Lifestyle View',
        alt: 'Wavy brown hair swept up in marbled mother-of-pearl acetate claw clip at cafe',
        style: 'Lifestyle',
        objectPosition: 'object-[62%_35%]',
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
    mainImage: MEDIA_ASSETS.ivoryPumps,
    imageFocus: 'object-[50%_68%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.ivoryPumps,
        angle: 'On-Foot · Editorial',
        alt: 'Woman walking in classic matte ivory pointed-toe court heels with tailored plum trousers',
        style: 'Editorial',
        objectPosition: 'object-[50%_68%]',
      },
      {
        url: MEDIA_ASSETS.accessoriesStillLife,
        angle: 'Studio Footwear Angle',
        alt: 'Minimalist ivory heeled footwear arranged cleanly on pale stone',
        style: 'Packaging',
        objectPosition: 'object-[85%_55%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  prod_pearl_ethnic_juttis: {
    productId: 'prod_pearl_ethnic_juttis',
    mainImage: MEDIA_ASSETS.pearlJuttis,
    imageFocus: 'object-[50%_65%]',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.pearlJuttis,
        angle: 'Close-up · Sandstone Steps',
        alt: 'Blush raw silk ethnic juttis with lavender-rose pearl embroidery paired with organza palazzo',
        style: 'Close-up',
        objectPosition: 'object-[50%_65%]',
      },
      {
        url: MEDIA_ASSETS.blushAnarkaliModel,
        angle: 'Styled with Anarkali',
        alt: 'Festive blush ethnic footwear paired with gota-hem Chanderi Anarkali',
        style: 'Editorial',
        objectPosition: 'object-[50%_80%]',
      },
    ],
    imageSource: DEFAULT_STUDIO_SOURCE,
    imageLicense: DEFAULT_STUDIO_LICENSE,
  },

  // GIFT SETS & BEAUTY COMBOS
  prod_glow_ritual_box: {
    productId: 'prod_glow_ritual_box',
    mainImage: MEDIA_ASSETS.glowRitualBox,
    imageFocus: 'object-center',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.glowRitualBox,
        angle: 'Complete 3-Piece Gift Box',
        alt: 'Blush linen keepsake box holding rose serum, petal toner, and ceramic moisturizer jar',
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
    mainImage: MEDIA_ASSETS.makeupCombo,
    imageFocus: 'object-center',
    galleryFrames: [
      {
        url: MEDIA_ASSETS.makeupCombo,
        angle: 'Complete 4-Piece Kit',
        alt: 'Two rose-gold velvet matte lipsticks, frosted glass foundation, and ballet pink blush compact flat-lay',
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

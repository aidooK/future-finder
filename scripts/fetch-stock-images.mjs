/**
 * fetch-stock-images.mjs
 *
 * Searches Unsplash for topic-matched, free landscape stock photos for every
 * non-World-Cup opportunity that does not already have a coverImage, downloads
 * them to public/images/posts/<slug>.jpg (1200x675), and updates MDX frontmatter.
 *
 * Usage:
 *   node scripts/fetch-stock-images.mjs
 */

import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

const ROOT = process.cwd()
const CONTENT_DIR = path.join(ROOT, 'content')
const OUTPUT_DIR = path.join(ROOT, 'public', 'images', 'posts')

// Topic-specific search queries keyed by `<category>/<slug>`
const TOPIC_QUERIES = {
  // === JOBS ===
  'jobs/a-steel-construction-site-staff-ghana-2026': 'construction site workers steel building',
  'jobs/aac-ghana-sales-agents-droppin-technologies-2026': 'sales team meeting smartphone business',
  'jobs/academic-city-lecturer-business-admin-2026': 'university professor lecture hall business',
  'jobs/academic-city-lecturer-materials-science-2026': 'materials science engineering laboratory',
  'jobs/afdb-internship-program-2027': 'modern office finance africa business',
  'jobs/amasha-partners-virtual-assistant-2026': 'remote work laptop desk coffee',
  'jobs/anglogold-ashanti-underground-mine-geologist-sunrise-dam-2026': 'geologist mining rocks field',
  'jobs/autopadi-sales-marketing-internship-2026': 'automotive car dealership showroom',
  'jobs/deputy-contract-procurement-manager-2026': 'business contract signing office',
  'jobs/electrofax-electric-motor-specialist-2026': 'electrical engineer motor workshop',
  'jobs/epiroc-ghana-graduate-trainee-program-2026': 'heavy machinery mining engineering',
  'jobs/everyday-items-ac-technician-madina-2026': 'air conditioning technician repair',
  'jobs/fao-paid-internship-programme-2027': 'agriculture food security farming',
  'jobs/fhi360-laboratory-diagnostics-officer-2026': 'medical laboratory scientist microscope',
  'jobs/fhi360-senior-emergency-response-officer-2026': 'humanitarian emergency response medical',
  'jobs/fhi360-senior-mel-officer-2026': 'data analytics research team office',
  'jobs/gates-foundation-ai-fellow-africa-2027': 'artificial intelligence technology africa',
  'jobs/gates-foundation-global-vacancies-2026': 'global health nonprofit team meeting',
  'jobs/gcb-bank-eaglet-management-trainee-programme-2026': 'banking finance corporate office',
  'jobs/general-manager-hospitality-abuja-2026': 'luxury hotel lobby hospitality',
  'jobs/georgette-barnes-national-service-obuasi-2026': 'logistics warehouse supply chain',
  'jobs/ghana-armed-forces-recruitment-officer-cadet-2026': 'military officer parade discipline',
  'jobs/grill-cook-adabraka-2026': 'chef cooking grill restaurant kitchen',
  'jobs/gwo-sevo-digital-marketing-agents-accra-2026': 'digital marketing social media laptop',
  'jobs/ilc-country-ambassador-ghana-2026': 'public speaking conference leadership',
  'jobs/jd-link-oil-filling-station-manager-2026': 'gas station fuel energy',
  'jobs/keymik-virtual-assistant-remote-2026': 'home office laptop workspace',
  'jobs/linfra-ghana-telecom-civil-site-engineer-2026': 'telecommunications tower engineer',
  'jobs/metal-craft-safety-officer-2026': 'industrial safety helmet engineer',
  'jobs/nestle-management-trainee-programme-2026': 'corporate graduates business team',
  'jobs/neuce-showroom-representative-2026': 'modern interior paint showroom',
  'jobs/orange-inspire-creative-program-alx-2026': 'creative design studio collaboration',
  'jobs/pops-theory-salesperson-spintex-2026': 'retail store customer service',
  'jobs/rivia-clinics-radiologist-ghana-2026': 'radiologist doctor medical scan',
  'jobs/skynet-express-customer-service-executive-2026': 'delivery courier logistics package',
  'jobs/tw-mines-metallurgist-nss-suhyenso-2026': 'metallurgy industrial metal lab',
  'jobs/wacsi-next-generation-internship-programme-2027': 'nonprofit community workshop africa',

  // === SCHOLARSHIPS ===
  'scholarships/africa-health-collaborative-knust-scholarship-2026': 'medical students hospital healthcare',
  'scholarships/belgium-ares-scholarship-2026': 'brussels belgium historic architecture',
  'scholarships/bulgaria-government-scholarship-2026': 'sofia bulgaria university architecture',
  'scholarships/cambridge-international-scholarship-2026': 'cambridge university uk college',
  'scholarships/chevening-scholarship-uk-2026': 'london uk university students',
  'scholarships/clarendon-fund-oxford-2026': 'oxford university library uk',
  'scholarships/commonwealth-masters-scholarship-uk-2026': 'british university campus autumn',
  'scholarships/commonwealth-phd-scholarship-uk-2026': 'university research library books',
  'scholarships/commonwealth-shared-scholarship-uk-2026': 'graduate students graduation uk',
  'scholarships/croatia-government-scholarship-2026': 'zagreb croatia city architecture',
  'scholarships/czech-government-scholarship-2026': 'prague czech republic architecture',
  'scholarships/daad-epos-scholarship-germany-2026': 'berlin germany university campus',
  'scholarships/daad-in-country-in-region-scholarships-ghana-2027': 'african university students library',
  'scholarships/daad-research-grants-germany-2026': 'science research laboratory germany',
  'scholarships/denmark-government-scholarship-2026': 'copenhagen denmark architecture canal',
  'scholarships/eiffel-excellence-scholarship-france-2026': 'paris france architecture university',
  'scholarships/epfl-master-excellence-fellowship-2026': 'modern science campus switzerland',
  'scholarships/erasmus-mundus-joint-masters-2026': 'european university students campus',
  'scholarships/estonia-scholarship-2026': 'tallinn estonia historic city',
  'scholarships/eth-zurich-excellence-scholarship-2026': 'zurich switzerland university city',
  'scholarships/finland-edufi-fellowship-2026': 'helsinki finland modern library',
  'scholarships/french-government-excellence-scholarship-2026': 'sorbonne paris france street',
  'scholarships/gates-cambridge-scholarship-uk-2026': 'cambridge river punting uk',
  'scholarships/getfund-local-scholarship-2026-2027': 'university graduation students smiling',
  'scholarships/government-of-ireland-scholarship-2026': 'dublin ireland trinity college',
  'scholarships/greek-government-scholarship-2026': 'athens greece acropolis architecture',
  'scholarships/heidelberg-university-scholarship-germany-2026': 'heidelberg germany old town',
  'scholarships/heinrich-boll-foundation-scholarship-germany-2026': 'renewable energy sustainability campus',
  'scholarships/holland-scholarship-netherlands-2026': 'amsterdam netherlands canal bicycles',
  'scholarships/humboldt-research-fellowship-germany-2026': 'academic researcher microscope lab',
  'scholarships/imperial-college-phd-scholarship-2026': 'london engineering science building',
  'scholarships/italian-government-maeci-scholarship-2026': 'rome italy historic university',
  'scholarships/kings-commonwealth-undergraduate-fellowships-2027': 'undergraduate students lecture hall',
  'scholarships/latvia-state-scholarship-2026': 'riga latvia historic architecture',
  'scholarships/lithuania-state-scholarship-2026': 'vilnius lithuania old town',
  'scholarships/mastercard-foundation-scholars-program-uct-2027': 'cape town university south africa',
  'scholarships/oead-austria-scholarship-2026': 'vienna austria classic architecture',
  'scholarships/oxford-pershing-square-scholarship-2026': 'mba business school oxford',
  'scholarships/poland-stefan-banach-scholarship-2026': 'warsaw poland university building',
  'scholarships/portugal-fct-scholarship-2026': 'lisbon portugal architecture',
  'scholarships/queen-elizabeth-commonwealth-scholarships-2027': 'diverse graduate students campus',
  'scholarships/rhodes-scholarship-2027': 'oxford university spires uk',
  'scholarships/rhodes-scholarship-west-africa-2027': 'students studying library books',
  'scholarships/romania-government-scholarship-2026': 'bucharest romania architecture',
  'scholarships/russia-government-scholarship-2026': 'moscow university architecture',
  'scholarships/sciences-po-mastercard-foundation-scholars-program-2027': 'paris international relations campus',
  'scholarships/slovakia-national-scholarship-2026': 'bratislava slovakia architecture',
  'scholarships/slovenia-zois-scholarship-2026': 'ljubljana slovenia bridge city',
  'scholarships/spain-government-scholarship-2026': 'madrid barcelona spain architecture',
  'scholarships/stipendium-hungaricum-2026': 'budapest hungary parliament river',
  'scholarships/swedish-institute-scholarship-2026': 'stockholm sweden waterfront city',
  'scholarships/swiss-government-excellence-scholarship-2026': 'bern geneva switzerland alps',
  'scholarships/tu-munich-heibrids-scholarship-2026': 'munich germany technology campus',
  'scholarships/turkiye-burslari-scholarship-2026': 'istanbul turkey bosphorus mosque',
  'scholarships/university-of-geneva-excellence-fellowship-2026': 'geneva switzerland lake city',
  'scholarships/university-of-lausanne-masters-grant-2026': 'lausanne switzerland lake alps',
  'scholarships/warwick-chancellors-scholarship-2026': 'modern university campus glass',

  // === STUDY ABROAD ===
  'study-abroad/chevening-scholarship-uk-2026': 'london big ben uk city',
  'study-abroad/daad-leadership-for-africa-scholarship-2027': 'germany university campus autumn',
  'study-abroad/wageningen-africa-scholarship-programme-2027': 'sustainable agriculture greenhouse research',

  // === ENTREPRENEURSHIP ===
  'entrepreneurship/anzisha-venture-building-fellowship-2027': 'young african entrepreneur startup',
  'entrepreneurship/autopadi-launch-event-accra-august-2026': 'tech launch event stage audience',
  'entrepreneurship/botswana-tech-fund-2026': 'startup founders tech office',
  'entrepreneurship/bridge-seed-global-accelerator-2026': 'startup pitch presentation meeting',
  'entrepreneurship/circularise-accelerator-kenya-2026': 'circular economy recycling green',
  'entrepreneurship/digital-africa-fuze-funding-2026': 'african tech startup developers',
  'entrepreneurship/growher-agribusiness-accelerator-2026': 'woman farmer agriculture harvest',
  'entrepreneurship/gsi-buildathon-port-harcourt-2026': 'hackathon developers coding laptops',
  'entrepreneurship/mest-ai-startup-program-2027': 'tech incubator workspace africa',
  'entrepreneurship/oceanlove-innovation-award-2026': 'ocean conservation waves blue',
  'entrepreneurship/post-growth-incubator-2026': 'sustainable green business workshop',
  'entrepreneurship/schneider-electric-go-green-2026': 'solar panels clean energy wind',
  'entrepreneurship/silicon-valley-fellowship-fall-2026': 'san francisco golden gate bridge',
  'entrepreneurship/swiss-re-entrepreneurs-for-resilience-award-2027': 'climate resilience community solar',
  'entrepreneurship/tony-elumelu-foundation-entrepreneurship-program-2027': 'african entrepreneurs business collaboration',

  // === GROWTH MINDSET ===
  'growth-mindset/ai-builders-challenge-ibm-bob-2026': 'developer coding artificial intelligence',
  'growth-mindset/ai-societal-impact-lab-fellowship-autumn-2026': 'artificial intelligence ethics technology',
  'growth-mindset/ckodon-foundation-undergraduate-mentorship-2026': 'mentorship students university discussion',
  'growth-mindset/datacamp-ai-explainer-video-competition-2026': 'video editing production studio',
  'growth-mindset/google-cloud-startup-school-agent-builder-2026': 'cloud computing server technology',
  'growth-mindset/how-to-write-scholarship-essay': 'student writing notebook laptop',
  'growth-mindset/iliad-ai-safety-programmes-2026': 'cybersecurity ai neural network',
  'growth-mindset/irex-community-solutions-program-2027': 'community leadership volunteering',
  'growth-mindset/mandela-washington-fellowship-2027': 'washington dc capitol leadership',
  'growth-mindset/plo-lumumba-pan-african-quiz-2026': 'africa map books education',
  'growth-mindset/tap-africa-career-capital-fellowship-2026': 'career workshop young professionals',
  'growth-mindset/yale-world-fellows-program-2027': 'yale university historic campus',
  'growth-mindset/zindi-climate-health-prediction-challenge-2026': 'climate data weather satellite',
}

const usedPhotoIds = new Set()

async function searchUnsplash(query) {
  const url = `https://unsplash.com/napi/search/photos?query=${encodeURIComponent(query)}&per_page=15&orientation=landscape`
  const res = await fetch(url, {
    headers: { 'User-Agent': 'FutureFinderAssetFetcher/1.0' },
  })
  if (!res.ok) throw new Error(`Unsplash HTTP ${res.status} for "${query}"`)
  const data = await res.json()
  const candidates = (data.results || []).filter(
    p => !p.premium && p.urls?.raw && p.urls.raw.includes('images.unsplash.com') && !usedPhotoIds.has(p.id)
  )
  return candidates[0] || null
}

async function downloadImage(photo, outPath) {
  const imgUrl = `${photo.urls.raw}&w=1200&h=675&fit=crop&auto=format&q=85`
  const res = await fetch(imgUrl)
  if (!res.ok) throw new Error(`Image download HTTP ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  fs.writeFileSync(outPath, buf)
}

function updateMdxFrontmatter(filePath, publicPath, altText, credit) {
  const raw = fs.readFileSync(filePath, 'utf-8')
  const parsed = matter(raw)
  parsed.data.coverImage = publicPath
  parsed.data.thumbnailType = 'photo'
  parsed.data.imageAlt = altText
  parsed.data.imageCredit = credit
  fs.writeFileSync(filePath, matter.stringify(parsed.content, parsed.data), 'utf-8')
}

async function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true })
  const entries = Object.entries(TOPIC_QUERIES)
  let updated = 0
  let skipped = 0
  let failed = 0

  for (let i = 0; i < entries.length; i++) {
    const [key, query] = entries[i]
    const [category, slug] = key.split('/')
    const mdxPath = path.join(CONTENT_DIR, category, `${slug}.mdx`)
    if (!fs.existsSync(mdxPath)) {
      console.warn(`⚠ Missing MDX: ${key}`)
      continue
    }

    const parsed = matter(fs.readFileSync(mdxPath, 'utf-8'))
    if (parsed.data.coverImage) {
      skipped++
      continue
    }

    const outFile = `${slug}.jpg`
    const outPath = path.join(OUTPUT_DIR, outFile)
    const publicPath = `/images/posts/${outFile}`

    try {
      let photo = await searchUnsplash(query)
      if (!photo) {
        // Fallback to category-level query if specific query returned no unused free photo
        const fallback = category === 'jobs'
          ? 'professional workplace office'
          : category === 'scholarships' || category === 'study-abroad'
            ? 'university campus students'
            : category === 'entrepreneurship'
              ? 'startup founders business'
              : 'learning technology innovation'
        photo = await searchUnsplash(fallback)
      }
      if (!photo) {
        throw new Error(`No free Unsplash photo found for "${query}"`)
      }

      usedPhotoIds.add(photo.id)
      await downloadImage(photo, outPath)

      const alt = (photo.alt_description || parsed.data.title || slug).slice(0, 140)
      const credit = photo.user?.name ? `Photo by ${photo.user.name} on Unsplash` : 'Photo via Unsplash'
      updateMdxFrontmatter(mdxPath, publicPath, alt, credit)
      updated++
      console.log(`✓ [${i + 1}/${entries.length}] ${key} -> ${outFile} (${photo.id})`)
    } catch (err) {
      failed++
      console.error(`✗ [${i + 1}/${entries.length}] ${key}: ${err.message}`)
    }
  }

  console.log(`\nDone. Updated: ${updated}, Skipped: ${skipped}, Failed: ${failed}`)
  if (failed > 0) process.exit(1)
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})

import { useCallback, useRef, useState } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProductModal from '../components/ProductModal'
import FloatingWhatsApp from '../components/FloatingWhatsApp'
import Hero from '../sections/Hero'
import Story from '../sections/Story'
import Contents from '../sections/Contents'
import Catalogue from '../sections/Catalogue'
import CustomOrders from '../sections/CustomOrders'
import { CatalogueProvider } from '../catalogue/CatalogueProvider'

const ALL = 'all'

/** The customer-facing catalogue, unchanged in look and feel. */
export default function PublicSite() {
  const [activeCategory, setActiveCategory] = useState(ALL)
  const [query, setQuery] = useState('')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const catalogueRef = useRef(null)

  /** Filter to a collection from the contents page, footer or pills. */
  const handleSelectCategory = useCallback((slug) => {
    setActiveCategory(slug)
    // Let React paint the filtered grid before scrolling to it.
    window.requestAnimationFrame(() => {
      catalogueRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }, [])

  const handleCloseModal = useCallback(() => setSelectedProduct(null), [])

  return (
    <CatalogueProvider>
      <a className="skip-link" href="#catalogue">
        Skip to catalogue
      </a>

      <Navbar />

      <main>
        <Hero />
        <Story />
        <Contents onSelectCategory={handleSelectCategory} />
        <Catalogue
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
          query={query}
          setQuery={setQuery}
          onOpenProduct={setSelectedProduct}
          sectionRef={catalogueRef}
        />
        <CustomOrders />
      </main>

      <Footer onSelectCategory={handleSelectCategory} />

      <FloatingWhatsApp />

      {selectedProduct && (
        <ProductModal product={selectedProduct} onClose={handleCloseModal} />
      )}
    </CatalogueProvider>
  )
}

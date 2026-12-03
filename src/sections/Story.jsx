import { Heart, Palette, PackageCheck } from 'lucide-react'
import ProductImage from '../components/ProductImage'
import { productImages } from '../data/seed'

const VALUES = [
  {
    Icon: Heart,
    title: 'Made by hand',
    copy: 'Every stitch is worked manually — no two pieces are ever identical.',
  },
  {
    Icon: Palette,
    title: 'Custom colours',
    copy: 'Ask for a palette that matches your room, your gift or your brand.',
  },
  {
    Icon: PackageCheck,
    title: 'Small batches',
    copy: 'Pieces are made in limited runs so each one keeps its own character.',
  },
]

export default function Story() {
  return (
    <section className="section section--cream" id="story" aria-labelledby="story-title">
      <div className="container story__grid">
        <div className="story__media-wrap">
          <ProductImage
            className="story__media"
            src={productImages.story}
            alt="A handmade crochet flower bouquet, one of the pieces in The Handmade Edit"
            ratio="4 / 5"
          />
          <div className="story__note">
            <strong>One loop at a time</strong>
            <span>Each order is crocheted after it is confirmed — never mass produced.</span>
          </div>
        </div>

        <div className="story__body">
          <span className="eyebrow">Our story</span>
          <h2 id="story-title">A small studio, a great deal of patience.</h2>

          <p>
            UJ CREATIONS began with a hook, a ball of yarn and the simple pleasure of
            making something slowly. What started as gifts for friends and family grew
            into a catalogue of pieces people kept asking for — soft plushies, pocket
            bouquets, charms for keys and cars, tie-backs for sunny windows.
          </p>

          <p>
            Nothing here is factory made. Yarn is chosen by hand, colours are matched by
            eye, and each piece is finished, checked and packed by the same pair of hands
            that made it. It is slow work, and we would not have it any other way.
          </p>

          <blockquote className="story__quote">
            “Handmade with love, one loop at a time.”
          </blockquote>

          <div className="story__values">
            {VALUES.map(({ Icon, title, copy }) => (
              <div className="value" key={title}>
                <span className="value__icon">
                  <Icon aria-hidden="true" />
                </span>
                <strong>{title}</strong>
                <p className="value__copy">{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

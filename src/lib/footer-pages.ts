export type FooterPageSection = {
  label?: string;
  title: string;
  body?: string[];
  points?: string[];
};

export type FooterPageContent = {
  slug: string;
  title: string;
  eyebrow: string;
  description: string;
  sections: FooterPageSection[];
  note?: string;
  emailLabel?: string;
};

export const footerPages: Record<string, FooterPageContent> = {
  "shipping-returns": {
    slug: "shipping-returns",
    title: "Shipping & returns",
    eyebrow: "Help · Delivery",
    description: "Clear details for getting your order and help if something is not right.",
    sections: [
      { label: "01 / Delivery", title: "Shipping information", body: ["Available delivery options and any charges are shown at checkout before you place an order.", "After your order is confirmed, open My orders in your customer dashboard to see its status. If a tracking link is available, you can open it from the same page."] },
      { label: "02 / Returns", title: "Request a return", body: ["When an order is marked delivered, eligible orders can show a return request option in My orders. Choose the order, share a short reason, and submit your request there.", "The seller reviews the request and updates its status. You can follow that status from your customer dashboard."] },
      { label: "03 / Need help?", title: "Contact us about an order", body: ["Include your order number and the email used at checkout so we can point you to the right place."], points: ["Order status and tracking", "Delivery address questions", "Return request help"] },
    ],
    emailLabel: "Email FrostFit support",
  },
  "size-guide": {
    slug: "size-guide",
    title: "Size guide",
    eyebrow: "Help · Fit",
    description: "Use the product’s available size options and fit notes to choose the layer that feels right.",
    sections: [
      { label: "01 / Start here", title: "Check each product page", body: ["Sizing and stock can differ between products. Open the product page and review its available size options before adding it to your bag.", "If a product includes measurements or fit notes, use those details for that item. The selected size and color are shown again at checkout."] },
      { label: "02 / Measure", title: "A quick fit check", points: ["Measure over the layers you expect to wear underneath.", "Keep the measuring tape level and comfortably close, not tight.", "Compare your measurements with the product’s own size details when they are provided.", "If you are between sizes, consider how much room you want for layering."] },
      { label: "03 / Still unsure?", title: "Ask before you order", body: ["Send us the product name and the size options you are considering. We can help you find the product information to compare." ] },
    ],
    emailLabel: "Ask about sizing",
  },
  "fabric-care": {
    slug: "fabric-care",
    title: "Fabric care",
    eyebrow: "Help · Care",
    description: "A little care helps your outerwear stay ready for more cold days. Always follow the care label on your garment first.",
    sections: [
      { label: "01 / Before washing", title: "Read the garment label", points: ["Check the sewn in care label before cleaning.", "Close zippers and fasteners, and empty pockets.", "Clean small marks gently when the care label allows it."] },
      { label: "02 / Washing", title: "Keep it gentle", body: ["Use only the wash method, temperature, and products allowed by your garment’s label. Technical shells, insulation, and trims may need different care.", "Avoid bleach, fabric softener, or high heat unless the care instructions specifically allow them."] },
      { label: "03 / Drying and storage", title: "Let the instructions lead", body: ["Follow the label for drying. Some insulated garments need specific drying steps to help the fill recover evenly.", "Store clean, fully dry outerwear in a cool, dry place. Avoid compressing it for long periods when you can."] },
    ],
    note: "These are general pointers. The care label on your specific item takes priority.",
  },
  contact: {
    slug: "contact",
    title: "Contact FrostFit",
    eyebrow: "Help · We are here",
    description: "Questions about a product, an order, or choosing a size? Send us a note and include the details that will help us understand.",
    sections: [
      { label: "01 / Customer care", title: "Email us", body: ["For order questions, include your order number. For product questions, include the product name or link."], points: ["Orders and delivery", "Returns and refunds", "Product details and sizing"] },
      { label: "02 / Sellers", title: "Selling on FrostFit", body: ["If you are a FrostFit seller, sign in to your seller dashboard for product, order, and review tools. For account help, email us from the address connected to your account."] },
    ],
    emailLabel: "hello@frostfit.com",
  },
  "our-story": {
    slug: "our-story",
    title: "Made for the wild cold.",
    eyebrow: "Studio · Our story",
    description: "FrostFit is built around a simple idea: winter layers should feel considered, useful, and ready to go further.",
    sections: [
      { label: "01 / The idea", title: "Warmth with a quieter point of view", body: ["We bring together outerwear selected for cold days, changing weather, and the layers in between. The focus is practical comfort with a clean, considered look."] },
      { label: "02 / What matters", title: "Useful details, thoughtful choices", points: ["Clear product information so you can compare before choosing.", "Room to layer without making getting dressed complicated.", "A considered range from independent sellers and makers."] },
      { label: "03 / Keep exploring", title: "Find your next layer", body: ["Explore the current collection, check each item’s details, and choose the layer that fits your day."] },
    ],
  },
  journal: {
    slug: "journal",
    title: "Journal",
    eyebrow: "Studio · Field notes",
    description: "Ideas for colder days, better layers, and a little more time outside.",
    sections: [
      { label: "Field note 01", title: "The art of the in between layer", body: ["A useful cold weather outfit is built one layer at a time. Start with what feels comfortable, add warmth where you need it, and leave enough room to move."] },
      { label: "Field note 02", title: "A slower morning, a longer walk", body: ["The best plans for a cold day can be simple: step outside, take the longer route, and let the weather set the pace."] },
      { label: "Field note 03", title: "Make your outerwear last", body: ["Care begins with the label. A few minutes spent checking the instructions can help you look after fabrics, insulation, and finishes the right way."] },
    ],
    note: "More FrostFit field notes will appear here as they are published.",
  },
  stockists: {
    slug: "stockists",
    title: "Stockists",
    eyebrow: "Studio · Find FrostFit",
    description: "Looking to see a piece in person? Ask us about current stockist information and product availability.",
    sections: [
      { label: "01 / Availability", title: "Check before you travel", body: ["Product selection and availability can vary by location. Contact us with the item you are looking for and your area, and we will share the latest information we have."] },
      { label: "02 / Interested in stocking FrostFit?", title: "Let’s talk", body: ["Tell us a little about your store and where you are based. Our team can follow up with the appropriate seller information."] },
    ],
    emailLabel: "Ask about stockists",
  },
  careers: {
    slug: "careers",
    title: "Careers",
    eyebrow: "Studio · Work with us",
    description: "We are always glad to hear from people who care about thoughtful products, helpful service, and making winter feel a little easier.",
    sections: [
      { label: "01 / Say hello", title: "Introduce yourself", body: ["Tell us what kind of work you do, what interests you about FrostFit, and how you would like to contribute. Please do not send sensitive personal documents in your first note."] },
      { label: "02 / Sellers and makers", title: "Build with FrostFit", body: ["If you make or sell outerwear, create a seller account to submit products for review and manage your store through the seller dashboard."] },
    ],
    emailLabel: "Get in touch about careers",
  },
};

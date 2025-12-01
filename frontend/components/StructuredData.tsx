/**
 * Composant pour injecter les structured data JSON-LD dans le head
 * 
 * Utilise le format JSON-LD recommandé par Google pour le SEO.
 * Les données structurées permettent aux moteurs de recherche
 * de mieux comprendre le contenu de la page.
 */

interface StructuredDataProps {
  data: object | object[];
}

/**
 * Composant pour injecter les structured data JSON-LD
 * 
 * @param data - Objet ou tableau d'objets JSON-LD à injecter
 */
export default function StructuredData({ data }: StructuredDataProps) {
  const jsonLd = Array.isArray(data) ? data : [data];

  return (
    <>
      {jsonLd.map((item, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }}
        />
      ))}
    </>
  );
}


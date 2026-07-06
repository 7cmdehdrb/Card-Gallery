export async function fetchYgoCard(cardName) {
  try {
    const url = new URL("https://db.ygoprodeck.com/api/v7/cardinfo.php");
    url.searchParams.set("name", cardName);
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }
    const json = await response.json();
    return json.data[0].card_images.map(img => img.image_url);
  } catch (error) {
    console.error("Error fetching YGO card:", error);
    return [];
  }
}

export async function searchYgoCards(keyword) {
  try {
    const url = new URL("https://db.ygoprodeck.com/api/v7/cardinfo.php");
    url.searchParams.set("fname", keyword);
    const response = await fetch(url);
    if (!response.ok) {
      if (response.status === 400) return []; // API returns 400 when no cards match
      throw new Error(`API request failed: ${response.status}`);
    }
    const json = await response.json();
    return json.data.slice(0, 50).flatMap(card => 
      card.card_images.map((img, index) => ({
        id: img.id,
        name: card.card_images.length > 1 ? `${card.name} (Art ${index + 1})` : card.name,
        url: img.image_url
      }))
    );
  } catch (error) {
    console.error("Error searching YGO cards:", error);
    return [];
  }
}

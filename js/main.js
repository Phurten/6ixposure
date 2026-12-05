const photos = [
  {
    title: "Weekend at the 6ix",
    date: "HACK THE 6IX",
    place: "Design sprint",
    src: "assests/pictures/IMG_2039.jpg",
    alt: "A presenter beside the Hack the 6ix event schedule"
  },
  {
    title: "Sharing ideas",
    date: "HACK THE 6IX",
    place: "Design sprint",
    src: "assests/pictures/IMG_2040.jpg",
    alt: "A presenter shares design sprint suggestions"
  },
  {
    title: "Setting the bar",
    date: "HACK THE 6IX",
    place: "Design sprint",
    src: "assests/pictures/IMG_2041.jpg",
    alt: "Judging criteria projected during a presentation"
  },
  {
    title: "A room full of ideas",
    date: "HACK THE 6IX",
    place: "Design sprint",
    src: "assests/pictures/IMG_2042.jpg",
    alt: "Participants gathered around tables at the event"
  },
  {
    title: "Deep in the work",
    date: "HACK THE 6IX",
    place: "Design sprint",
    src: "assests/pictures/IMG_2043.jpg",
    alt: "A participant working on a laptop"
  },
  {
    title: "Around the table",
    date: "HACK THE 6IX",
    place: "Design sprint",
    src: "assests/pictures/IMG_2045.jpg",
    alt: "Attendees working around workshop tables"
  },
  {
    title: "Across the room",
    date: "HACK THE 6IX",
    place: "Design sprint",
    src: "assests/pictures/IMG_2046.jpg",
    alt: "Participants collaborating at the event"
  },
  {
    title: "Working through ideas",
    date: "HACK THE 6IX",
    place: "Design sprint",
    src: "assests/pictures/IMG_2047.jpg",
    alt: "An attendee working on a laptop during the event"
  },
  {
    title: "The conversations",
    date: "HACK THE 6IX",
    place: "Design sprint",
    src: "assests/pictures/IMG_2048.jpg",
    alt: "Attendees gathered during the design sprint"
  },
  {
    title: "Between sessions",
    date: "HACK THE 6IX",
    place: "Design sprint",
    src: "assests/pictures/IMG_2049.jpg",
    alt: "Participants talking at the event"
  },
  {
    title: "Prototype in progress",
    date: "HACK THE 6IX",
    place: "Design sprint",
    src: "assests/pictures/IMG_2050.jpg",
    alt: "A laptop displaying the 6IXPOSURE prototype"
  },
  {
    title: "Coffee break",
    date: "HACK THE 6IX",
    place: "Design sprint",
    src: "assests/pictures/IMG_2051.jpg",
    alt: "A drink on the table during the event"
  },
  {
    title: "Snack break",
    date: "HACK THE 6IX",
    place: "Design sprint",
    src: "assests/pictures/IMG_2052.jpg",
    alt: "A snack on the table during the event"
  }
];

const defaultAlbumId = "hack-the-6ix";
const albums = [
  {
    id: defaultAlbumId,
    title: "Hack the 6ix",
    description: "Design sprint",
    cover: "assests/pictures/IMG_2041.jpg",
    collaborative: true,
    members: [
      ["J", "Jordan Lee", "Owner"],
      ["M", "Maya Chen", "Can add photos"],
      ["A", "Alex Rivera", "Can add photos"],
      ["S", "Sam Patel", "Can view"]
    ]
  }
];
const landing = document.querySelector(".landing-hero");
const siteHeader = document.querySelector(".site-header");
const appShell = document.querySelector("#app-shell");
const appScreens = [...document.querySelectorAll(".app-screen")];
const appHeader = document.querySelector(".app-header");
const appNav = document.querySelector(".app-nav");
const homeGallery = document.querySelector(".home-gallery-scroll");
const homeGalleryTrack = document.querySelector(".home-gallery-track");
const statusMessage = document.querySelector(".status-message");
const collectionPanel = document.querySelector("#collection-panel");
const sharePanel = document.querySelector("#share-panel");
const browseResults = document.querySelector("#browse-results");
const immersivePhoto = document.querySelector(".immersive-photo");
const photoDetailImage = document.querySelector(".photo-detail-image");
const photoActionMenu = document.querySelector("[data-photo-menu]");
const photoMoreButton = document.querySelector("[data-photo-more]");
const uploadDialog = document.querySelector("#upload-dialog");
const createAlbumDialog = document.querySelector("#create-album-dialog");
const uploadInput = document.querySelector("#photo-upload");
const uploadProgressChip = document.querySelector("[data-upload-progress]");
const favoritePhotos = new Set();
let activeScreen = "landing";
let previousScreen = "home";
let shareReturnScreen = "collection";
let galleryReturnScreen = "collection";
let detailReturnScreen = "home";
let activeAlbumId = defaultAlbumId;
let detailPhotoIndices = photos.map((_, index) => index);
let galleryPhotoIndices = photos.map((_, index) => index);
let activeIndex = 0;
let activeFilter = "all";
let activeCollectionTab = "photos";
let activeShareTab = "invite";
let accessMode = "Can view & add";
let linkExpiry = "30 days";
let uploadAlbumId = defaultAlbumId;
let uploadFiles = [];
let uploadProgress = 0;
let uploadTimer = 0;
let uploadBackgroundEnabled = false;
let createAlbumContext = "browse";
let selectedAlbumForUpload = defaultAlbumId;
let touchStartX = null;
let detailTouchStartX = null;
let galleryCycleWidth = 0;
let galleryCycleHeight = 0;
let galleryCycleStart = 0;
let galleryCycleTop = 0;
let galleryScrollFrame = 0;
let collectionGalleryScrollFrame = 0;
let statusTimeout;

function getAlbum(albumId = defaultAlbumId) {
  return albums.find((album) => album.id === albumId) ?? albums[0];
}

function getPhotoAlbumId(photo) {
  return photo.albumId ?? defaultAlbumId;
}

function getAlbumPhotoIndices(albumId) {
  return photos.reduce((indices, photo, index) => {
    if (getPhotoAlbumId(photo) === albumId) indices.push(index);
    return indices;
  }, []);
}

function getNavigationScreen(screen) {
  if (["home", "discover", "collection"].includes(screen)) return screen;
  if (screen === "share") return getNavigationScreen(shareReturnScreen);
  if (screen === "detail") return getNavigationScreen(detailReturnScreen);
  if (screen === "gallery") return getNavigationScreen(galleryReturnScreen);
  return "collection";
}

function showStatus(message) {
  statusMessage.textContent = message;
  statusMessage.classList.add("is-visible");
  window.clearTimeout(statusTimeout);
  statusTimeout = window.setTimeout(() => {
    statusMessage.classList.remove("is-visible");
  }, 3200);
}

function showScreen(name) {
  if (
    name === "collection" &&
    activeScreen !== "collection" &&
    activeScreen !== "share" &&
    activeScreen !== "gallery"
  ) {
    previousScreen = activeScreen;
  }

  activeScreen = name;
  landing.hidden = true;
  siteHeader.hidden = true;
  appShell.hidden = false;
  appHeader.hidden = name !== "home";
  appScreens.forEach((screen) => {
    screen.hidden = screen.dataset.screen !== name;
  });
  document.body.classList.toggle("home-gallery-active", name === "home");
  document.body.classList.toggle("immersive-gallery-active", name === "gallery");
  appNav.hidden = false;
  const activeNavScreen = getNavigationScreen(name);
  appNav.querySelectorAll("[data-open-screen]").forEach((item) => {
    item.classList.toggle("is-active", item.dataset.openScreen === activeNavScreen);
  });

  if (name === "home") {
    if (galleryCycleWidth === 0) {
      requestAnimationFrame(positionHomeGallery);
    } else {
      requestAnimationFrame(updateGalleryDepth);
    }
  }
  if (name === "discover") renderDiscover();
  if (name === "collection") {
    renderCollectionHeader();
    renderCollectionPanel();
  }
  if (name === "detail") renderPhotoDetail();
  if (name === "share") {
    renderShareHeader();
    renderSharePanel(activeShareTab);
    renderShareSettings();
  }
  if (name === "gallery") renderImmersivePhoto();
  window.scrollTo(0, 0);
}

function openCollection(albumId = activeAlbumId) {
  if (activeScreen !== "collection") previousScreen = activeScreen;
  activeAlbumId = albums.some((album) => album.id === albumId) ? albumId : defaultAlbumId;
  showScreen("collection");
}

function openPhotoDetail(index, returnTo = activeScreen) {
  activeIndex = index;
  detailReturnScreen = returnTo;
  detailPhotoIndices = returnTo === "collection"
    ? getAlbumPhotoIndices(activeAlbumId)
    : photos.map((_, photoIndex) => photoIndex);
  if (!detailPhotoIndices.includes(index)) detailPhotoIndices = photos.map((_, photoIndex) => photoIndex);
  closePhotoActionMenu();
  showScreen("detail");
}

function openShare() {
  shareReturnScreen = activeScreen;
  accessMode = getAlbum(activeAlbumId).collaborative ? "Can view & add" : "Can view only";
  activeShareTab = "invite";
  document.querySelectorAll(".share-tab").forEach((tab) => {
    const selected = tab.dataset.shareTab === activeShareTab;
    tab.classList.toggle("is-selected", selected);
    tab.setAttribute("aria-selected", String(selected));
  });
  showScreen("share");
}

function openGallery() {
  galleryReturnScreen = activeScreen;
  galleryPhotoIndices = activeScreen === "collection"
    ? getAlbumPhotoIndices(activeAlbumId)
    : photos.map((_, index) => index);
  if (galleryPhotoIndices.length === 0) {
    showStatus("Add photos to this album before opening Gallery view.");
    return;
  }
  if (!galleryPhotoIndices.includes(activeIndex)) activeIndex = galleryPhotoIndices[0] ?? 0;
  showScreen("gallery");
}

function renderShareSettings() {
  const album = getAlbum(activeAlbumId);
  accessMode = album.collaborative ? "Can view & add" : "Can view only";
  document.querySelector("[data-access-setting] strong span").textContent = accessMode;
  document.querySelector("[data-expiry-setting] strong span").textContent = linkExpiry;
}

function goBack() {
  if (activeScreen === "share") {
    showScreen(shareReturnScreen);
  } else if (activeScreen === "gallery") {
    showScreen(galleryReturnScreen);
  } else if (activeScreen === "detail") {
    showScreen(detailReturnScreen);
  } else if (activeScreen === "collection") {
    showScreen(previousScreen);
  } else {
    showScreen("home");
  }
}

function setActivePhoto(index) {
  activeIndex = (index + photos.length) % photos.length;
  renderHomeGallerySelection();
}

function moveCarousel(amount) {
  const sequence = activeScreen === "detail" ? detailPhotoIndices : galleryPhotoIndices;
  if (sequence.length === 0) return;
  const position = sequence.indexOf(activeIndex);
  const nextPosition = (Math.max(position, 0) + amount + sequence.length) % sequence.length;
  setActivePhoto(sequence[nextPosition]);
}

function createHomeGalleryTile(photo, index, copyIndex, tilePosition, isDecorative, returnTo = "home") {
  const card = document.createElement("button");
  card.className = "home-gallery-tile";
  card.type = "button";
  card.setAttribute("aria-label", `Open photo: ${photo.title}`);
  card.dataset.photoIndex = String(index);
  card.dataset.galleryCopy = String(copyIndex);
  card.dataset.galleryPosition = String(tilePosition);
  if (isDecorative) {
    card.tabIndex = -1;
    card.setAttribute("aria-hidden", "true");
  }

  const image = document.createElement("img");
  image.src = photo.src;
  image.alt = photo.alt;

  const caption = document.createElement("span");
  caption.className = "photo-caption";
  const title = document.createElement("span");
  title.textContent = photo.title;
  const date = document.createElement("small");
  date.textContent = photo.date;
  caption.append(title, date);
  card.append(image, caption);

  card.addEventListener("click", () => {
    const index = Number(card.dataset.photoIndex);
    activeIndex = index;
    if (returnTo === "home") renderHomeGallerySelection();
    openPhotoDetail(index, returnTo);
  });
  return card;
}

function renderHomeGallery() {
  homeGalleryTrack.replaceChildren();
  const columns = 3;
  const rows = Math.max(3, Math.ceil(photos.length / columns));

  for (let copyIndex = 0; copyIndex < 9; copyIndex += 1) {
    const cycle = document.createElement("div");
    cycle.className = "home-gallery-cycle";
    cycle.dataset.galleryCopy = String(copyIndex);
    if (copyIndex !== 4) cycle.setAttribute("aria-hidden", "true");

    for (let tileIndex = 0; tileIndex < columns * rows; tileIndex += 1) {
      const index = tileIndex % photos.length;
      const isDecorative = copyIndex !== 4 || tileIndex >= photos.length;
      cycle.append(createHomeGalleryTile(photos[index], index, copyIndex, tileIndex, isDecorative));
    }
    homeGalleryTrack.append(cycle);
  }

  activeIndex %= photos.length;
  renderHomeGallerySelection();
  requestAnimationFrame(positionHomeGallery);
}

function renderHomeGallerySelection() {
  homeGalleryTrack.querySelectorAll(".home-gallery-tile").forEach((tile) => {
    const isCurrent = Number(tile.dataset.galleryPosition) === activeIndex && tile.dataset.galleryCopy === "4";
    tile.classList.toggle("is-current", isCurrent);
    tile.setAttribute("aria-current", String(isCurrent));
  });
}

function positionHomeGallery() {
  const middleCycle = homeGalleryTrack.children[4];
  if (!middleCycle || homeGallery.clientWidth === 0) return;

  const styles = getComputedStyle(homeGalleryTrack);
  const columnGap = Number.parseFloat(styles.columnGap) || 0;
  const rowGap = Number.parseFloat(styles.rowGap) || 0;
  galleryCycleWidth = middleCycle.getBoundingClientRect().width + columnGap;
  galleryCycleHeight = middleCycle.getBoundingClientRect().height + rowGap;
  galleryCycleStart = middleCycle.offsetLeft;
  galleryCycleTop = middleCycle.offsetTop;
  homeGallery.scrollLeft = galleryCycleStart;
  homeGallery.scrollTop = galleryCycleTop;
  updateGalleryDepth();
}

function updateGalleryDepth() {
  updateGalleryDepthFor(homeGallery, homeGalleryTrack);
}

function updateGalleryDepthFor(scrollElement, trackElement) {
  const viewport = scrollElement.getBoundingClientRect();
  const center = viewport.left + viewport.width / 2;
  const centerY = viewport.top + viewport.height / 2;
  const depthRangeX = Math.max(viewport.width * 0.85, 1);
  const depthRangeY = Math.max(viewport.height * 0.85, 1);
  const poses = [];

  trackElement.querySelectorAll(".home-gallery-tile").forEach((tile) => {
    const bounds = tile.getBoundingClientRect();
    const distanceX = Math.max(-1, Math.min(1, (bounds.left + bounds.width / 2 - center) / depthRangeX));
    const distanceY = Math.max(-1, Math.min(1, (bounds.top + bounds.height / 2 - centerY) / depthRangeY));
    const distance = Math.min(1, Math.hypot(distanceX, distanceY) / Math.SQRT2);
    const proximity = 1 - distance;
    poses.push({
      tile,
      depth: `${Math.round(proximity * 58)}px`,
      pitch: `${(distanceY * 12).toFixed(1)}deg`,
      yaw: `${(-distanceX * 28).toFixed(1)}deg`,
      roll: `${(-distanceX * 4).toFixed(1)}deg`,
      scale: `${(0.9 + proximity * 0.1).toFixed(3)}`
    });
  });

  poses.forEach(({ tile, depth, pitch, yaw, roll, scale }) => {
    tile.style.setProperty("--gallery-depth", depth);
    tile.style.setProperty("--gallery-pitch", pitch);
    tile.style.setProperty("--gallery-yaw", yaw);
    tile.style.setProperty("--gallery-roll", roll);
    tile.style.setProperty("--gallery-scale", scale);
  });
}

function handleHomeGalleryScroll() {
  if (galleryCycleWidth > 0) {
    if (homeGallery.scrollLeft < galleryCycleStart) {
      homeGallery.scrollLeft += galleryCycleWidth;
    } else if (homeGallery.scrollLeft >= galleryCycleStart + galleryCycleWidth) {
      homeGallery.scrollLeft -= galleryCycleWidth;
    }
  }
  if (galleryCycleHeight > 0) {
    if (homeGallery.scrollTop < galleryCycleTop) {
      homeGallery.scrollTop += galleryCycleHeight;
    } else if (homeGallery.scrollTop >= galleryCycleTop + galleryCycleHeight) {
      homeGallery.scrollTop -= galleryCycleHeight;
    }
  }

  if (galleryScrollFrame) return;
  galleryScrollFrame = requestAnimationFrame(() => {
    galleryScrollFrame = 0;
    updateGalleryDepth();
  });
}

homeGallery.addEventListener("scroll", handleHomeGalleryScroll, { passive: true });
homeGallery.addEventListener("wheel", (event) => {
  if (event.shiftKey && Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
    event.preventDefault();
    homeGallery.scrollLeft += event.deltaY;
  }
}, { passive: false });
homeGallery.addEventListener("keydown", (event) => {
  const directions = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1]
  };
  const direction = directions[event.key];
  if (!direction) return;
  event.preventDefault();
  homeGallery.scrollBy({
    left: direction[0] * homeGallery.clientWidth * 0.75,
    top: direction[1] * homeGallery.clientHeight * 0.75,
    behavior: "smooth"
  });
});
window.addEventListener("resize", () => {
  if (homeGallery.clientWidth > 0) requestAnimationFrame(positionHomeGallery);
  const collectionGallery = collectionPanel.querySelector(".collection-gallery-scroll");
  const collectionTrack = collectionGallery?.querySelector(".home-gallery-track");
  if (collectionGallery && collectionTrack) {
    requestAnimationFrame(() => updateGalleryDepthFor(collectionGallery, collectionTrack));
  }
});

function renderCollectionPanel() {
  collectionPanel.replaceChildren();
  const albumPhotoIndices = getAlbumPhotoIndices(activeAlbumId);
  if (activeCollectionTab === "photos") {
    if (albumPhotoIndices.length > 1) {
      const scrollElement = document.createElement("div");
      scrollElement.className = "home-gallery-scroll collection-gallery-scroll";
      scrollElement.setAttribute("role", "region");
      scrollElement.setAttribute("aria-label", "Photos in this collection. Scroll to explore.");
      scrollElement.tabIndex = 0;

      const track = document.createElement("div");
      track.className = "home-gallery-track collection-gallery-track";
      const cycle = document.createElement("div");
      cycle.className = "home-gallery-cycle collection-gallery-cycle";
      albumPhotoIndices.forEach((index, tilePosition) => {
        const tile = createHomeGalleryTile(photos[index], index, 0, tilePosition, false, "collection");
        tile.classList.toggle("is-current", index === activeIndex);
        cycle.append(tile);
      });
      track.append(cycle);
      scrollElement.append(track);
      scrollElement.addEventListener("scroll", () => {
        if (collectionGalleryScrollFrame) return;
        collectionGalleryScrollFrame = requestAnimationFrame(() => {
          collectionGalleryScrollFrame = 0;
          updateGalleryDepthFor(scrollElement, track);
        });
      }, { passive: true });
      scrollElement.addEventListener("keydown", (event) => {
        const directions = {
          ArrowLeft: [-1, 0],
          ArrowRight: [1, 0],
          ArrowUp: [0, -1],
          ArrowDown: [0, 1]
        };
        const direction = directions[event.key];
        if (!direction) return;
        event.preventDefault();
        scrollElement.scrollBy({
          left: direction[0] * scrollElement.clientWidth * 0.75,
          top: direction[1] * scrollElement.clientHeight * 0.75,
          behavior: "smooth"
        });
      });
      collectionPanel.append(scrollElement);
      requestAnimationFrame(() => updateGalleryDepthFor(scrollElement, track));
      return;
    }

    const grid = document.createElement("div");
    grid.className = "collection-photo-grid";
    albumPhotoIndices.forEach((index) => {
      const photo = photos[index];
      const tile = document.createElement("button");
      tile.className = "collection-photo";
      tile.type = "button";
      tile.setAttribute("aria-label", `Open photo: ${photo.title}`);
      const image = document.createElement("img");
      image.src = photo.src;
      image.alt = photo.alt;
      const caption = document.createElement("span");
      caption.textContent = photo.title;
      tile.append(image, caption);
      tile.addEventListener("click", () => {
        openPhotoDetail(index, "collection");
      });
      grid.append(tile);
    });
    if (albumPhotoIndices.length) {
      collectionPanel.append(grid);
    } else {
      const empty = document.createElement("p");
      empty.className = "collection-empty";
      empty.textContent = "This album is ready for its first photos.";
      collectionPanel.append(empty);
    }
  } else if (activeCollectionTab === "timeline") {
    const timeline = document.createElement("div");
    timeline.className = "timeline-list";
    albumPhotoIndices.forEach((index) => {
      const photo = photos[index];
      const row = document.createElement("div");
      row.className = "timeline-row";
      const image = document.createElement("img");
      image.src = photo.src;
      image.alt = "";
      const text = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = photo.title;
      const detail = document.createElement("small");
      detail.textContent = `${photo.date} · ${photo.place}`;
      text.append(title, detail);
      row.append(image, text);
      timeline.append(row);
    });
    collectionPanel.append(timeline);
  } else {
    const members = document.createElement("div");
    members.className = "member-list";
    const album = getAlbum(activeAlbumId);
    album.members.forEach(([initial, name, access]) => {
      const row = document.createElement("div");
      row.className = "member-row";
      const avatar = document.createElement("span");
      avatar.className = "member-avatar";
      avatar.textContent = initial;
      const label = document.createElement("span");
      label.textContent = name;
      const role = document.createElement("small");
      role.textContent = access;
      row.append(avatar, label, role);
      members.append(row);
    });
    collectionPanel.append(members);
  }
}

function renderCollectionHeader() {
  const album = getAlbum(activeAlbumId);
  const albumPhotoIndices = getAlbumPhotoIndices(activeAlbumId);
  const cover = document.querySelector(".collection-cover > img");
  const firstPhoto = albumPhotoIndices.length ? photos[albumPhotoIndices[0]] : null;
  cover.hidden = !firstPhoto && !album.cover;
  if (!cover.hidden) cover.src = firstPhoto?.src ?? album.cover;
  cover.alt = `${album.title} album cover`;
  document.querySelector("#collection-title").textContent = album.title;
  document.querySelector("#collection-description").textContent = album.description;
  document.querySelector("#collection-photo-count").textContent = String(albumPhotoIndices.length);
  document.querySelector(".collection-cover-copy p").textContent = album.members.length > 1
    ? "SHARED COLLECTION"
    : album.collaborative ? "COLLABORATIVE ALBUM" : "PRIVATE COLLECTION";
  const memberStack = document.querySelector(".member-stack");
  memberStack.replaceChildren();
  album.members.slice(0, 3).forEach(([initial]) => {
    const member = document.createElement("span");
    member.textContent = initial;
    memberStack.append(member);
  });
  if (album.members.length > 3) {
    const additional = document.createElement("span");
    additional.className = "member-more";
    additional.textContent = `+${album.members.length - 3}`;
    memberStack.append(additional);
  }
  memberStack.setAttribute("aria-label", `${album.members.length} member${album.members.length === 1 ? "" : "s"}`);
}

function renderDiscover() {
  const query = document.querySelector("#discover-search").value.trim().toLowerCase();
  document.querySelectorAll(".discover-card").forEach((card) => {
    const tags = card.dataset.tags.split(" ");
    const matchesFilter = activeFilter === "all" || tags.includes(activeFilter);
    const matchesSearch = !query || card.textContent.toLowerCase().includes(query);
    card.hidden = !matchesFilter || !matchesSearch;
  });

  browseResults.replaceChildren();
  let resultCount = 0;
  if (activeFilter === "albums") {
    albums
      .filter((album) => !query || album.title.toLowerCase().includes(query))
      .forEach((album) => {
        const card = document.createElement("button");
        card.className = "browse-album-card";
        card.type = "button";
        card.dataset.openCollection = "";
        card.dataset.albumId = album.id;
        const cover = document.createElement("img");
        const photoIndex = getAlbumPhotoIndices(album.id)[0];
        cover.hidden = photoIndex === undefined && !album.cover;
        if (!cover.hidden) cover.src = photoIndex === undefined ? album.cover : photos[photoIndex].src;
        cover.alt = "";
        const copy = document.createElement("span");
        const title = document.createElement("strong");
        title.textContent = album.title;
        const count = document.createElement("small");
        const photoCount = getAlbumPhotoIndices(album.id).length;
        count.textContent = `${photoCount} ${photoCount === 1 ? "photo" : "photos"}`;
        copy.append(title, count);
        card.append(cover, copy, createIcon("caret-right"));
        browseResults.append(card);
        resultCount += 1;
      });
  } else {
    const matchingPhotos = photos
      .map((photo, index) => ({ photo, index }))
      .filter(({ photo }) => {
        const text = `${photo.title} ${photo.alt} ${photo.place} ${getAlbum(getPhotoAlbumId(photo)).title}`.toLowerCase();
        const matchesSearch = !query || text.includes(query);
        const matchesCategory = activeFilter === "all"
          || activeFilter === "memories"
          || (activeFilter === "places" && photo.place !== "Your device")
          || (activeFilter === "people" && /\b(people|presenter|participants?|attendees?)\b/i.test(photo.alt));
        return matchesSearch && matchesCategory;
      });
    matchingPhotos.forEach(({ photo, index }) => {
      const card = document.createElement("button");
      card.className = "browse-photo-card";
      card.type = "button";
      card.setAttribute("aria-label", `Open photo: ${photo.title}`);
      const image = document.createElement("img");
      image.src = photo.src;
      image.alt = photo.alt;
      const title = document.createElement("span");
      title.textContent = photo.title;
      card.append(image, title);
      card.addEventListener("click", () => openPhotoDetail(index, "discover"));
      browseResults.append(card);
      resultCount += 1;
    });
  }
  const categoryTitles = {
    all: "Recent photos",
    people: "People",
    places: "Places",
    albums: "Albums",
    memories: "Memories"
  };
  document.querySelector(".browse-results-title").textContent = categoryTitles[activeFilter];
  document.querySelector(".browse-results-count").textContent = String(resultCount);
  document.querySelector(".empty-state").hidden = resultCount > 0;
  document.querySelector(".discover-heading").hidden = Boolean(query);
  document.querySelector(".filter-row").hidden = Boolean(query);
}

function setBrowseFilter(filter) {
  activeFilter = filter;
  document.querySelectorAll("[data-filter]").forEach((button) => {
    const selected = button.dataset.filter === filter;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  renderDiscover();
}

function createIcon(name) {
  const icon = document.createElement("i");
  icon.className = `ph ph-${name}`;
  icon.setAttribute("aria-hidden", "true");
  return icon;
}

function renderShareHeader() {
  const album = getAlbum(activeAlbumId);
  document.querySelector("#share-title").textContent = `Share ${album.title}`;
  document.querySelector(".share-screen-heading .screen-kicker").textContent =
    album.collaborative ? "INVITE TO ALBUM" : "SHARING OPTIONS";
}

function renderSharePanel(tab) {
  sharePanel.replaceChildren();
  const album = getAlbum(activeAlbumId);
  if (tab === "invite") {
    const qr = document.createElement("div");
    qr.className = "qr-preview";
    qr.setAttribute("aria-label", "Illustrative QR preview; guest invitations are not connected");
    ["qr-corner-one", "qr-corner-two", "qr-corner-three"].forEach((cornerClass) => {
      const corner = document.createElement("span");
      corner.className = `qr-corner ${cornerClass}`;
      qr.append(corner);
    });
    const mark = document.createElement("span");
    mark.className = "qr-mark";
    mark.textContent = "6";
    qr.append(mark);

    const hint = document.createElement("p");
    hint.className = "share-hint";
    hint.textContent = album.collaborative
      ? "Invite people to join and add their photos"
      : "Invite people to view this album";
    const note = document.createElement("p");
    note.className = "share-note";
    note.textContent = "Preview only: links and QR codes don't grant access. Guest joining needs a backend, which this prototype doesn't have.";
    const copy = document.createElement("button");
    copy.className = "copy-link-button";
    copy.type = "button";
    copy.dataset.copyLink = "";
    copy.append(createIcon("link-simple"), document.createTextNode(" Copy invite link"));
    const inviteForm = document.createElement("form");
    inviteForm.className = "invite-form";
    const email = document.createElement("input");
    email.type = "email";
    email.name = "email";
    email.placeholder = "Email address";
    email.autocomplete = "email";
    email.required = true;
    email.setAttribute("aria-label", "Invite by email address");
    const invite = document.createElement("button");
    invite.type = "submit";
    invite.textContent = "Invite";
    inviteForm.append(email, invite);
    sharePanel.append(qr, hint, note, copy, inviteForm);
  } else {
    const hint = document.createElement("p");
    hint.className = "share-hint";
    hint.textContent = album.collaborative ? "People with the link can add photos" : "People with the link can view";
    const note = document.createElement("p");
    note.className = "share-note";
    note.textContent = "This is a local preview link. Guest access needs server-side identity and album permissions before it can work.";
    const link = document.createElement("input");
    link.className = "share-link-field";
    link.type = "text";
    link.readOnly = true;
    link.value = createShareLink();
    link.setAttribute("aria-label", "Collection invite link");
    const copy = document.createElement("button");
    copy.className = "copy-link-button";
    copy.type = "button";
    copy.dataset.copyLink = "";
    copy.append(createIcon("link-simple"), document.createTextNode(" Copy link"));
    sharePanel.append(hint, note, link, copy);
  }
}

function renderImmersivePhoto() {
  const photo = photos[activeIndex];
  const index = galleryPhotoIndices.indexOf(activeIndex);
  immersivePhoto.src = photo.src;
  immersivePhoto.alt = photo.alt;
  document.querySelector(".immersive-caption").textContent = `${photo.title} · ${photo.place}`;
  document.querySelector(".immersive-counter").textContent =
    `${String(index + 1).padStart(2, "0")} / ${String(galleryPhotoIndices.length).padStart(2, "0")}`;
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    immersivePhoto.animate(
      [
        { opacity: 0.55, transform: "translateZ(-90px) rotateY(12deg) scale(0.86)" },
        { opacity: 1, transform: "translateZ(0) rotateY(-3deg) rotateZ(-1.5deg) scale(1)" }
      ],
      { duration: 420, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
    );
  }
}

function closePhotoActionMenu() {
  photoActionMenu.hidden = true;
  photoMoreButton.setAttribute("aria-expanded", "false");
}

function renderPhotoDetail() {
  const photo = photos[activeIndex];
  if (!photo) return;

  photoDetailImage.src = photo.src;
  photoDetailImage.alt = photo.alt;
  document.querySelector(".photo-detail-counter").textContent =
    `${String(detailPhotoIndices.indexOf(activeIndex) + 1).padStart(2, "0")} / ${String(detailPhotoIndices.length).padStart(2, "0")}`;
  document.querySelector("#photo-detail-title").textContent = photo.title;
  document.querySelector(".photo-detail-date").textContent =
    photo.date === "JUST ADDED" ? "Just added" : "October 14, 2026";

  const locationLink = document.querySelector(".photo-detail-location");
  locationLink.querySelector("span").textContent = photo.place === "Your device"
    ? "Location unavailable"
    : "Toronto, Ontario";
  locationLink.href = photo.place === "Your device"
    ? "#photo-location"
    : `https://maps.google.com/?q=${encodeURIComponent("Toronto, Ontario")}`;
  locationLink.toggleAttribute("aria-disabled", photo.place === "Your device");
  if (photo.place === "Your device") {
    locationLink.removeAttribute("target");
  } else {
    locationLink.target = "_blank";
  }

  const album = getAlbum(getPhotoAlbumId(photo));
  const collectionLink = document.querySelector(".photo-detail-collection");
  collectionLink.dataset.albumId = album.id;
  collectionLink.querySelector("strong").textContent = album.title;
  const favoriteButton = document.querySelector("[data-photo-favorite]");
  const isFavorite = favoritePhotos.has(photo.src);
  favoriteButton.setAttribute("aria-pressed", String(isFavorite));
  favoriteButton.classList.toggle("is-favorite", isFavorite);
  favoriteButton.lastElementChild.textContent = isFavorite ? "Favorited" : "Favorite";

  const fileName = photo.src.split(/[?#]/)[0].split("/").pop();
  const fileType = fileName.match(/\.([^.]+)$/)?.[1]?.toUpperCase() ?? "IMAGE";
  document.querySelector(".photo-detail-file-type").textContent = fileType;
  document.querySelector(".photo-detail-dimensions").textContent = "Loading…";
  if (photoDetailImage.complete && photoDetailImage.naturalWidth) updatePhotoDimensions();
}

function updatePhotoDimensions() {
  const dimensions = photoDetailImage.naturalWidth && photoDetailImage.naturalHeight
    ? `${photoDetailImage.naturalWidth} × ${photoDetailImage.naturalHeight}px`
    : "Loading…";
  document.querySelector(".photo-detail-dimensions").textContent = dimensions;
}

function handlePhotoAction(action) {
  const photo = photos[activeIndex];
  if (!photo) return;

  if (action === "download") {
    const downloadLink = document.createElement("a");
    downloadLink.href = photo.src;
    const extension = photo.src.split(/[?#]/)[0].match(/\.([^.]+)$/)?.[1] ?? "jpg";
    downloadLink.download = `${photo.title.replace(/[^\w-]+/g, "-") || "photo"}.${extension}`;
    downloadLink.click();
  } else if (action === "edit") {
    showStatus("Photo editing isn't available in this preview yet.");
  } else if (action === "move") {
    showStatus("Moving photos isn't available in this preview yet.");
  } else if (action === "delete") {
    if (photos.length === 1) {
      showStatus("The last photo can't be removed from this preview.");
      return;
    }
    if (!window.confirm(`Remove "${photo.title}" from this preview? The original file won't be deleted.`)) return;
    const deletedIndex = activeIndex;
    photos.splice(activeIndex, 1);
    favoritePhotos.delete(photo.src);
    if (photo.src.startsWith("blob:")) URL.revokeObjectURL(photo.src);
    detailPhotoIndices = detailReturnScreen === "collection"
      ? getAlbumPhotoIndices(activeAlbumId)
      : photos.map((_, index) => index);
    if (detailPhotoIndices.length === 0) {
      renderHomeGallery();
      renderCollectionHeader();
      renderCollectionPanel();
      renderDiscover();
      showScreen(detailReturnScreen);
      showStatus("Photo removed from this preview. The original file is unchanged.");
      return;
    }
    activeIndex = detailPhotoIndices[Math.min(deletedIndex, detailPhotoIndices.length - 1)];
    renderHomeGallery();
    renderCollectionPanel();
    renderCollectionHeader();
    renderDiscover();
    renderPhotoDetail();
    showStatus("Photo removed from this preview. The original file is unchanged.");
  }
}

function populateUploadAlbums() {
  const select = document.querySelector("#upload-album-select");
  select.replaceChildren();
  albums.forEach((album) => {
    const option = document.createElement("option");
    option.value = album.id;
    option.textContent = album.title;
    select.append(option);
  });
  select.value = albums.some((album) => album.id === activeAlbumId) ? activeAlbumId : defaultAlbumId;
}

function setUploadStep(step) {
  document.querySelectorAll("[data-upload-step]").forEach((section) => {
    section.hidden = section.dataset.uploadStep !== step;
  });
}

function openUploadDialog() {
  if (uploadTimer) {
    setUploadStep("progress");
    uploadDialog.showModal();
    return;
  }
  if (!uploadDialog.open) {
    populateUploadAlbums();
    setUploadStep("select");
    uploadDialog.showModal();
  }
}

function openCreateAlbumDialog(context = "browse") {
  createAlbumContext = context;
  document.querySelector("#album-title-input").value = "";
  document.querySelector("[data-album-collaborative]").checked = true;
  document.querySelector("[data-create-and-share]").hidden = context === "upload";
  if (!createAlbumDialog.open) createAlbumDialog.showModal();
}

function createAlbum(shareAfterCreate = false) {
  const titleInput = document.querySelector("#album-title-input");
  const title = titleInput.value.trim();
  if (!title) {
    showStatus("Add an album title before continuing.");
    titleInput.focus();
    return;
  }

  const album = {
    id: `album-${Date.now().toString(36)}`,
    title,
    description: "New album",
    cover: "",
    collaborative: document.querySelector("[data-album-collaborative]").checked,
    members: [["Y", "You", "Owner"]]
  };
  albums.push(album);
  activeAlbumId = album.id;
  createAlbumDialog.close();
  renderCollectionHeader();
  renderDiscover();

  if (createAlbumContext === "upload") {
    uploadAlbumId = album.id;
    populateUploadAlbums();
    document.querySelector("#upload-album-select").value = album.id;
    setUploadStep("select");
    if (!uploadDialog.open) uploadDialog.showModal();
    return;
  }

  if (shareAfterCreate) {
    openShare();
  } else {
    showScreen("discover");
    showStatus("Album created in this preview. Add photos or open its sharing options.");
  }
}

function startPhotoUpload() {
  if (uploadFiles.length === 0) {
    showStatus("Choose at least one photo to continue.");
    setUploadStep("select");
    return;
  }

  uploadBackgroundEnabled = document.querySelector("[data-upload-background]").checked;
  uploadAlbumId = document.querySelector("#upload-album-select").value || uploadAlbumId;
  uploadProgress = 0;
  setUploadStep("progress");
  document.querySelector("[data-upload-progress-copy]").textContent =
    `Adding ${uploadFiles.length} photo${uploadFiles.length === 1 ? "" : "s"} to ${getAlbum(uploadAlbumId).title}.`;
  document.querySelector("[data-minimize-upload]").hidden = !uploadBackgroundEnabled;
  document.querySelector("[data-close-upload]").hidden = true;
  uploadProgressChip.hidden = !uploadBackgroundEnabled;
  updateUploadProgress();
  uploadTimer = window.setInterval(() => {
    uploadProgress = Math.min(100, uploadProgress + 12);
    updateUploadProgress();
    if (uploadProgress >= 100) finishPhotoUpload();
  }, 180);
}

function updateUploadProgress() {
  document.querySelector("[data-upload-progress-bar]").style.width = `${uploadProgress}%`;
  document.querySelector("[data-upload-progress-value]").textContent = `${uploadProgress}%`;
  document.querySelector("[data-upload-progress-label]").textContent =
    `Adding photos · ${uploadProgress}%`;
}

function finishPhotoUpload() {
  window.clearInterval(uploadTimer);
  uploadTimer = 0;
  const newPhotos = uploadFiles.map((file) => ({
    title: file.name.replace(/\.[^.]+$/, "") || "New memory",
    date: "JUST ADDED",
    place: "Your device",
    albumId: uploadAlbumId,
    src: URL.createObjectURL(file),
    alt: `Uploaded photo: ${file.name}`
  }));
  photos.unshift(...newPhotos);
  activeIndex = 0;
  uploadFiles = [];
  uploadProgressChip.hidden = true;
  renderHomeGallery();
  renderCollectionPanel();
  renderCollectionHeader();
  renderDiscover();
  document.querySelector("[data-upload-complete-copy]").textContent =
    `${newPhotos.length} photo${newPhotos.length === 1 ? "" : "s"} added to ${getAlbum(uploadAlbumId).title}. This preview doesn't save or upload files to a server.`;
  document.querySelector("[data-close-upload]").hidden = false;
  if (uploadDialog.open) {
    setUploadStep("complete");
  } else {
    showStatus(`${newPhotos.length} photo${newPhotos.length === 1 ? "" : "s"} added to this preview.`);
  }
}

function closeUploadDialog() {
  if (uploadTimer && !uploadBackgroundEnabled) return;
  if (uploadTimer) {
    uploadDialog.close();
    uploadProgressChip.hidden = false;
    return;
  }
  uploadFiles = [];
  uploadInput.value = "";
  uploadDialog.close();
}

function createShareLink() {
  const baseUrl = window.location.href.split("#")[0];
  const slug = getAlbum(activeAlbumId).title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${baseUrl}#invite/${slug}`;
}

async function copyShareLink() {
  try {
    await navigator.clipboard.writeText(createShareLink());
    showStatus("Preview link copied. It won't grant access until guest sharing is connected.");
  } catch {
    showStatus("Couldn't copy the invite link on this device.");
  }
}

document.querySelector("[data-open-app]").addEventListener("click", () => showScreen("home"));
document.querySelector(".account-link").addEventListener("click", () => {
  showStatus("Sign-in isn't connected in this preview yet.");
});

document.querySelectorAll("[data-open-screen]").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.openScreen === "collection") {
      openCollection();
    } else {
      showScreen(button.dataset.openScreen);
    }
  });
});

document.querySelectorAll("[data-open-collection]").forEach((button) => {
  button.addEventListener("click", () => openCollection(button.dataset.albumId));
});

browseResults.addEventListener("click", (event) => {
  const albumButton = event.target.closest("[data-open-collection]");
  if (albumButton) openCollection(albumButton.dataset.albumId);
});

document.querySelectorAll("[data-browse-filter]").forEach((button) => {
  button.addEventListener("click", () => setBrowseFilter(button.dataset.browseFilter));
});

document.querySelectorAll("[data-create-album]").forEach((button) => {
  button.addEventListener("click", () => openCreateAlbumDialog("browse"));
});

document.querySelector("[data-open-upload]").addEventListener("click", openUploadDialog);
document.querySelectorAll("[data-open-share]").forEach((button) => {
  button.addEventListener("click", openShare);
});

document.querySelectorAll("[data-open-gallery]").forEach((button) => {
  button.addEventListener("click", openGallery);
});

document.querySelectorAll("[data-back]").forEach((button) => {
  button.addEventListener("click", goBack);
});

photoDetailImage.addEventListener("load", updatePhotoDimensions);
document.querySelector(".photo-detail-location").addEventListener("click", (event) => {
  if (photos[activeIndex]?.place === "Your device") {
    event.preventDefault();
    showStatus("Location information isn't available for this photo.");
  }
});
document.querySelector("[data-photo-favorite]").addEventListener("click", (event) => {
  const photo = photos[activeIndex];
  if (!photo) return;
  if (favoritePhotos.has(photo.src)) {
    favoritePhotos.delete(photo.src);
  } else {
    favoritePhotos.add(photo.src);
  }
  const button = event.currentTarget;
  const isFavorite = favoritePhotos.has(photo.src);
  button.setAttribute("aria-pressed", String(isFavorite));
  button.classList.toggle("is-favorite", isFavorite);
  button.lastElementChild.textContent = isFavorite ? "Favorited" : "Favorite";
});
document.querySelector("[data-photo-share]").addEventListener("click", () => {
  closePhotoActionMenu();
  activeAlbumId = getPhotoAlbumId(photos[activeIndex]);
  openShare();
});
photoMoreButton.addEventListener("click", () => {
  const isOpening = photoActionMenu.hidden;
  photoActionMenu.hidden = !isOpening;
  photoMoreButton.setAttribute("aria-expanded", String(isOpening));
});
document.querySelectorAll("[data-photo-action]").forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.photoAction;
    closePhotoActionMenu();
    handlePhotoAction(action);
  });
});
document.querySelector("[data-add-people]").addEventListener("click", () => {
  showStatus("People tagging isn't available in this preview yet.");
});
document.querySelector(".photo-detail-previous").addEventListener("click", () => {
  moveCarousel(-1);
  renderPhotoDetail();
});
document.querySelector(".photo-detail-next").addEventListener("click", () => {
  moveCarousel(1);
  renderPhotoDetail();
});
document.querySelector(".photo-detail-hero").addEventListener("pointerdown", (event) => {
  detailTouchStartX = event.clientX;
  event.currentTarget.setPointerCapture(event.pointerId);
});
document.querySelector(".photo-detail-hero").addEventListener("pointerup", (event) => {
  if (detailTouchStartX === null) return;
  const distance = event.clientX - detailTouchStartX;
  if (Math.abs(distance) > 40) {
    moveCarousel(distance < 0 ? 1 : -1);
    renderPhotoDetail();
  }
  detailTouchStartX = null;
});
document.querySelector(".photo-detail-hero").addEventListener("pointercancel", () => {
  detailTouchStartX = null;
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".photo-detail-actions")) closePhotoActionMenu();
});

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    setBrowseFilter(button.dataset.filter);
  });
});

document.querySelector("#discover-search").addEventListener("input", renderDiscover);

document.querySelectorAll("[data-collection-tab]").forEach((button) => {
  button.addEventListener("click", () => {
    activeCollectionTab = button.dataset.collectionTab;
    document.querySelectorAll("[data-collection-tab]").forEach((tab) => {
      const selected = tab === button;
      tab.classList.toggle("is-selected", selected);
      tab.setAttribute("aria-selected", String(selected));
    });
    renderCollectionPanel();
  });
});

document.querySelectorAll("[data-share-tab]").forEach((button) => {
  button.addEventListener("click", () => {
    activeShareTab = button.dataset.shareTab;
    document.querySelectorAll("[data-share-tab]").forEach((tab) => {
      const selected = tab === button;
      tab.classList.toggle("is-selected", selected);
      tab.setAttribute("aria-selected", String(selected));
    });
    renderSharePanel(activeShareTab);
  });
});

sharePanel.addEventListener("click", (event) => {
  if (event.target.closest("[data-copy-link]")) copyShareLink();
});
sharePanel.addEventListener("submit", (event) => {
  if (!event.target.matches(".invite-form")) return;
  event.preventDefault();
  const email = new FormData(event.target).get("email");
  if (!email) return;
  event.target.reset();
  showStatus(`Invite for ${email} is a preview only; guest accounts aren't connected.`);
});

document.querySelector("[data-access-setting]").addEventListener("click", () => {
  getAlbum(activeAlbumId).collaborative = !getAlbum(activeAlbumId).collaborative;
  renderShareHeader();
  renderSharePanel(activeShareTab);
  renderShareSettings();
  showStatus("Album sharing settings changed in this preview only.");
});

document.querySelector("[data-expiry-setting]").addEventListener("click", () => {
  const expiries = ["30 days", "7 days", "Never"];
  linkExpiry = expiries[(expiries.indexOf(linkExpiry) + 1) % expiries.length];
  renderShareSettings();
  showStatus("Link expiry changed in this preview only.");
});

document.querySelector(".icon-button[aria-label='Search']").addEventListener("click", () => {
  showScreen("discover");
  document.querySelector("#discover-search").focus();
});

document.querySelector(".cover-menu").addEventListener("click", () => {
  showStatus("More collection actions are coming soon.");
});

document.querySelectorAll("[data-collection-tab]").forEach((tab) => {
  tab.setAttribute("aria-controls", "collection-panel");
});
document.querySelectorAll("[data-share-tab]").forEach((tab) => {
  tab.setAttribute("aria-controls", "share-panel");
});

document.querySelector("[data-choose-upload-photos]").addEventListener("click", () => {
  selectedAlbumForUpload = document.querySelector("#upload-album-select").value || defaultAlbumId;
  uploadInput.click();
});
uploadInput.addEventListener("change", (event) => {
  uploadFiles = [...event.currentTarget.files];
  event.currentTarget.value = "";
  if (!uploadFiles.length) return;
  uploadAlbumId = selectedAlbumForUpload;
  document.querySelector("[data-upload-review-copy]").textContent =
    `${uploadFiles.length} photo${uploadFiles.length === 1 ? "" : "s"} will be added to ${getAlbum(uploadAlbumId).title}.`;
  document.querySelector("[data-upload-background]").checked = false;
  setUploadStep("review");
  if (!uploadDialog.open) uploadDialog.showModal();
});
document.querySelector("[data-start-upload]").addEventListener("click", startPhotoUpload);
document.querySelector("[data-edit-upload-selection]").addEventListener("click", () => {
  document.querySelector("#upload-album-select").value = uploadAlbumId;
  setUploadStep("select");
});
document.querySelector("[data-close-upload]").addEventListener("click", closeUploadDialog);
document.querySelector("[data-minimize-upload]").addEventListener("click", () => {
  uploadDialog.close();
  uploadProgressChip.hidden = false;
});
document.querySelector("[data-show-upload-progress]").addEventListener("click", () => {
  if (!uploadTimer) return;
  setUploadStep("progress");
  uploadDialog.showModal();
});
document.querySelector("[data-finish-upload]").addEventListener("click", () => {
  uploadDialog.close();
  uploadFiles = [];
});
document.querySelector("[data-create-album-from-upload]").addEventListener("click", () => {
  selectedAlbumForUpload = document.querySelector("#upload-album-select").value || defaultAlbumId;
  openCreateAlbumDialog("upload");
});
document.querySelector("[data-create-album-submit]").addEventListener("click", () => createAlbum());
document.querySelector("[data-create-and-share]").addEventListener("click", () => createAlbum(true));
document.querySelector("[data-close-album]").addEventListener("click", () => createAlbumDialog.close());
uploadDialog.addEventListener("cancel", (event) => {
  if (uploadTimer && !uploadBackgroundEnabled) {
    event.preventDefault();
  } else if (uploadTimer) {
    uploadProgressChip.hidden = false;
  } else {
    uploadFiles = [];
    uploadInput.value = "";
  }
});
createAlbumDialog.addEventListener("cancel", () => {
  if (createAlbumContext === "upload") {
    populateUploadAlbums();
    document.querySelector("#upload-album-select").value = selectedAlbumForUpload;
    setUploadStep("select");
  }
});

document.querySelector(".immersive-previous").addEventListener("click", () => {
  moveCarousel(-1);
  renderImmersivePhoto();
});
document.querySelector(".immersive-next").addEventListener("click", () => {
  moveCarousel(1);
  renderImmersivePhoto();
});
document.querySelector(".immersive-prev-button").addEventListener("click", () => {
  moveCarousel(-1);
  renderImmersivePhoto();
});
document.querySelector(".immersive-next-button").addEventListener("click", () => {
  moveCarousel(1);
  renderImmersivePhoto();
});

const immersiveStage = document.querySelector(".immersive-stage");
immersiveStage.addEventListener("pointerdown", (event) => {
  touchStartX = event.clientX;
});
immersiveStage.addEventListener("pointerup", (event) => {
  if (touchStartX === null) return;
  const distance = event.clientX - touchStartX;
  if (Math.abs(distance) > 40) {
    moveCarousel(distance < 0 ? 1 : -1);
    renderImmersivePhoto();
  }
  touchStartX = null;
});
immersiveStage.addEventListener("pointercancel", () => {
  touchStartX = null;
});

document.addEventListener("keydown", (event) => {
  if (activeScreen === "detail") {
    if (event.key === "Escape") {
      if (!photoActionMenu.hidden) {
        closePhotoActionMenu();
      } else {
        showScreen(detailReturnScreen);
      }
    } else if (event.key === "ArrowRight") {
      moveCarousel(1);
      renderPhotoDetail();
    } else if (event.key === "ArrowLeft") {
      moveCarousel(-1);
      renderPhotoDetail();
    }
    return;
  }
  if (activeScreen !== "gallery") return;
  if (event.key === "ArrowRight") {
    moveCarousel(1);
    renderImmersivePhoto();
  } else if (event.key === "ArrowLeft") {
    moveCarousel(-1);
    renderImmersivePhoto();
  } else if (event.key === "Escape") {
    showScreen("collection");
  }
});

renderHomeGallery();
renderDiscover();

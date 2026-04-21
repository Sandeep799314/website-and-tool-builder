// src/context/PageContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { DEFAULT_PACKAGES } from "../data/holidays";

const PageContext = createContext();

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const DEFAULT_PAGE_DATA = {
  branding: { type: "text", value: "travsplatform" },
  hero: {
    title: "Discover Your Next Adventure",
    subtitle: "Smart travel planning with holiday calendars, curated packages, and exclusive deals.",
    buttonText: "Search"
  },
  sections: {
    destinations: { title: "Trending Destinations", subtitle: "Explore" },
    packages: { title: "Smart Package Picks", subtitle: "Curated For You" },
    calendar: { title: "Holiday Calendar & Contact", subtitle: "Plan Smart" },
  },
  countries: ["india"],
  packages: DEFAULT_PACKAGES,
  selectedCalendars: ["full", "long"],
  showContactForm: true,
  contactFields: [
    { name: "name", label: "Your Name", type: "text", enabled: true },
    { name: "email", label: "Email Address", type: "email", enabled: true },
    { name: "phone", label: "Phone Number", type: "tel", enabled: true },
    { name: "message", label: "Message/Query", type: "textarea", enabled: true },
  ],
  themeColor: "#E8960C",
  widgets: ["destinations", "flights", "hotels", "packages", "calendar", "contact"],
  hiddenWidgets: [],
  flightMargin: 10,
  hotelMargin: 15,
  activeLayout: "ModernTravel",
  calendarTheme: "classic",
  extraPages: [],
  published: false,
};

export function PageProvider({ children }) {
  const { currentUser } = useAuth();

  const [allPages, setAllPages] = useState([]);
  const [currentPageId, setCurrentPageId] = useState(null);
  const [draftData, setDraftData] = useState(DEFAULT_PAGE_DATA);
  const [publishedData, setPublishedData] = useState(DEFAULT_PAGE_DATA);
  const [pageName, setPageName] = useState("Untitled Page");

  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [loadingPage, setLoadingPage] = useState(true);

  // --- GLOBAL PACKAGES LOGIC ---
  const fetchGlobalPackages = useCallback(async () => {
    if (!currentUser) return;
    try {
      const token = await currentUser.getIdToken();
      const response = await fetch(`${API_BASE_URL}/packages`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok && data.packages) {
        // Only update draftData with global packages if we don't have local packages yet 
        // or if we are explicitly initializing/syncing
        setDraftData(prev => ({ 
          ...prev, 
          packages: data.packages.length > 0 ? data.packages : prev.packages 
        }));
      }
    } catch (e) {
      console.error("Error fetching global packages:", e);
    }
  }, [currentUser]);

  const addGlobalPackage = async (pkg) => {
    if (!currentUser) return;
    try {
      const token = await currentUser.getIdToken();
      const response = await fetch(`${API_BASE_URL}/packages`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(pkg),
      });
      if (response.ok) fetchGlobalPackages();
    } catch (e) { console.error(e); }
  };

  const updateGlobalPackage = async (pkgId, updates) => {
    if (!currentUser) return;
    try {
      const token = await currentUser.getIdToken();
      const response = await fetch(`${API_BASE_URL}/packages/${pkgId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(updates),
      });
      if (response.ok) fetchGlobalPackages();
    } catch (e) { console.error(e); }
  };

  const deleteGlobalPackage = async (pkgId) => {
    if (!currentUser) return;
    try {
      const token = await currentUser.getIdToken();
      const response = await fetch(`${API_BASE_URL}/packages/${pkgId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) fetchGlobalPackages();
    } catch (e) { console.error(e); }
  };

  // --- PAGE LOGIC ---
  const fetchAllPages = useCallback(async (type = "website") => {
    if (!currentUser) return;
    try {
      const token = await currentUser.getIdToken();
      const response = await fetch(`${API_BASE_URL}/pages?type=${type}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) setAllPages(data.pages || []);
    } catch (e) {
      console.error("Error fetching all pages:", e);
    }
  }, [currentUser]);

  const loadPage = useCallback(async (pageId, type = "website") => {
    if (!currentUser) return;
    setLoadingPage(true);
    try {
      const token = await currentUser.getIdToken();
      const response = await fetch(`${API_BASE_URL}/pages/${pageId}?type=${type}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok && data.page) {
        const draft = data.page.draft || DEFAULT_PAGE_DATA;
        const published = data.page.publishedVersion || DEFAULT_PAGE_DATA;
        setDraftData({ ...DEFAULT_PAGE_DATA, ...draft });
        setPublishedData({ ...DEFAULT_PAGE_DATA, ...published, published: data.page.isPublished || false });
        setCurrentPageId(data.page.id);
        const loadedName = data.page.pageName;
        setPageName(typeof loadedName === "string" ? loadedName : (loadedName?.branding?.value || "Untitled Page"));
        // After loading a page, sync with global packages
        await fetchGlobalPackages();
      }
    } catch (e) {
      console.error("Error loading page:", e);
    }
    setLoadingPage(false);
  }, [currentUser, fetchGlobalPackages]);

  const updateField = useCallback((key, value) => {
    setDraftData((prev) => ({ ...prev, [key]: value }));
  }, []);

  const saveDraft = useCallback(
    async (customName, dataOverride, pageType = "website") => {
      if (!currentUser) return null;
      setSaving(true);
      let nameToSave = customName || pageName;
      if (typeof nameToSave !== "string") nameToSave = nameToSave?.branding?.value || "Untitled Page";
      const dataToSave = dataOverride || draftData;
      try {
        const token = await currentUser.getIdToken();
        const response = await fetch(`${API_BASE_URL}/pages/save`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ ...dataToSave, pageId: currentPageId, pageName: nameToSave, pageType }),
        });
        const result = await response.json();
        if (response.ok) {
          if (!currentPageId) setCurrentPageId(result.pageId);
          setPageName(nameToSave);
          setSaveMsg("Saved!");
          fetchAllPages(pageType);
          setTimeout(() => setSaveMsg(""), 2500);
          return result.pageId;
        } else {
          setSaveMsg(result.error || "Error saving.");
        }
      } catch (e) {
        setSaveMsg("Error saving.");
        console.error(e);
      } finally { setSaving(false); }
      return null;
    },
    [currentUser, draftData, currentPageId, pageName, fetchAllPages]
  );

  const publishPage = useCallback(
    async (customName, pageType = "website") => {
      if (!currentUser) return;
      setPublishing(true);
      try {
        const id = await saveDraft(customName, null, pageType);
        const finalId = id || currentPageId;
        if (!finalId) throw new Error("Could not determine Page ID");
        const token = await currentUser.getIdToken();
        const response = await fetch(`${API_BASE_URL}/pages/publish/${finalId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ pageName: customName || pageName, pageType })
        });
        if (response.ok) {
          setPublishedData({ ...draftData, published: true });
          setSaveMsg("Published! 🎉");
          fetchAllPages(pageType);
          setTimeout(() => setSaveMsg(""), 3000);
          return true;
        } else {
          const result = await response.json();
          setSaveMsg(result.error || "Publish failed.");
          return false;
        }
      } catch (e) {
        setSaveMsg("Error publishing.");
        console.error(e);
        return false;
      } finally { setPublishing(false); }
    },
    [currentUser, draftData, saveDraft, currentPageId, pageName, fetchAllPages]
  );

  const deletePage = useCallback(async (pageId, type = "website") => {
    if (!currentUser) return;
    try {
      const token = await currentUser.getIdToken();
      const response = await fetch(`${API_BASE_URL}/pages/${pageId}?type=${type}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        if (currentPageId === pageId) {
          setCurrentPageId(null);
          setDraftData(DEFAULT_PAGE_DATA);
          setPageName("Untitled Page");
        }
        fetchAllPages(type);
      }
    } catch (e) { console.error("Error deleting page:", e); }
  }, [currentUser, currentPageId, fetchAllPages]);

  const createNewPage = useCallback(() => {
    setCurrentPageId(null);
    setDraftData(DEFAULT_PAGE_DATA);
    setPublishedData(DEFAULT_PAGE_DATA);
    setPageName("New Page");
    fetchGlobalPackages(); // Ensure we have the latest global packages
  }, [fetchGlobalPackages]);

  useEffect(() => {
    if (!currentUser) { setLoadingPage(false); return; }
    const init = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const mode = urlParams.get("tool") || "website";
      await Promise.all([fetchAllPages(mode), fetchGlobalPackages()]);
      setLoadingPage(false);
    };
    init();
  }, [currentUser, fetchAllPages, fetchGlobalPackages]);

  const isDirty = JSON.stringify(draftData) !== JSON.stringify(publishedData);

  return (
    <PageContext.Provider
      value={{
        pageData: draftData,
        draftData,
        publishedData,
        currentPageId,
        allPages,
        pageName,
        setPageName,
        saveDraft,
        publishPage,
        deletePage,
        loadPage,
        createNewPage,
        fetchAllPages,
        fetchGlobalPackages,
        addGlobalPackage,
        updateGlobalPackage,
        deleteGlobalPackage,
        saving,
        publishing,
        saveMsg,
        loadingPage,
        updateField,
        isDirty,
      }}
    >
      {children}
    </PageContext.Provider>
  );
}

export function usePageContext() {
  return useContext(PageContext);
}

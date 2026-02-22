import React, { useState, useRef, useEffect } from "react";
import { StyleSheet, View, StatusBar, Text, TouchableOpacity, BackHandler, Modal, ActivityIndicator } from "react-native";
import { WebView } from "react-native-webview";
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function App() {
  const webViewRef = useRef(null);
  const modalWebViewRef = useRef(null);
  
  const [canGoBack, setCanGoBack] = useState(false);
  const [uyariModali, setUyariModali] = useState(false);
  const [secimModali, setSecimModali] = useState(false);
  const [sayfaModali, setSayfaModali] = useState(false);
  const [modalUrl, setModalUrl] = useState("");
  const [modalBaslik, setModalBaslik] = useState("");
  const [loading, setLoading] = useState(false);

  const smartScript = `
    (function() {
      const isLogged = document.body.classList.contains('logged-in');
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'AUTH_STATUS',
        status: isLogged
      }));
      if (window.location.href.includes('action=logout')) {
        const logoutBtn = document.querySelector('a[href*="action=logout"]');
        if (logoutBtn) { window.location.href = logoutBtn.href; }
      }
    })();
  `;

  const handlePress = (targetType) => {
    const checkScript = `
      (function() {
        if (window.ReactNativeWebView) {
          const isLogged = document.body.classList.contains('logged-in');
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'BUTTON_CLICK',
            status: isLogged,
            target: '${targetType}'
          }));
        }
      })();
    `;
    webViewRef.current?.injectJavaScript(checkScript);
  };

  const git = (url) => {
    webViewRef.current?.injectJavaScript(`window.location.href = '${url}';`);
  };

  const sayfayiAcPopUp = (link, baslik) => {
    setSecimModali(false);
    setUyariModali(false);
    setModalUrl(link);
    setModalBaslik(baslik);
    setSayfaModali(true);
  };

  useEffect(() => {
    const backAction = () => {
      if (sayfaModali) { setSayfaModali(false); return true; }
      if (secimModali || uyariModali) { setSecimModali(false); setUyariModali(false); return true; }
      if (canGoBack) { webViewRef.current.goBack(); return true; }
      return false;
    };
    const handler = BackHandler.addEventListener("hardwareBackPress", backAction);
    return () => handler.remove();
  }, [canGoBack, sayfaModali, secimModali, uyariModali]);

  return (
    <SafeAreaProvider>
      <View style={styles.anaEkran}>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        
        <SafeAreaView style={styles.webAlani} edges={['top']}>
          <WebView 
            ref={webViewRef}
            source={{ uri: "https://renklitarifler.com" }} 
            onNavigationStateChange={(nav) => {
              setCanGoBack(nav.canGoBack);
              if (nav.url.includes('loggedout=true')) git("https://renklitarifler.com");
            }}
            onLoadEnd={() => webViewRef.current?.injectJavaScript(smartScript)}
            onMessage={(event) => {
              try {
                const data = JSON.parse(event.nativeEvent.data);
                if (data.type === 'BUTTON_CLICK') {
                  if (data.status) {
                    git(data.target === 'tarif' ? "https://renklitarifler.com/hesabim/icerik-ekle/tarif/" : "https://renklitarifler.com/hesabim/");
                  } else {
                    data.target === 'tarif' ? setUyariModali(true) : setSecimModali(true);
                  }
                }
                if (data.type === 'LOGIN_SUCCESS') {
                  setSayfaModali(false);
                  setLoading(true);
                  setTimeout(() => { webViewRef.current?.reload(); setLoading(false); }, 1500);
                }
              } catch (e) { }
            }}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            sharedCookiesEnabled={true}
          />
        </SafeAreaView>

        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#9f153e" />
            <Text style={styles.loadingMetin}>Güncelleniyor...</Text>
          </View>
        )}

        <View style={styles.altMenu}>
          <TouchableOpacity style={styles.tab} onPress={() => git("https://renklitarifler.com")}>
            <Ionicons name="home" size={26} color="#9f153e" />
            <Text style={styles.tabMetin}>Ana Sayfa</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.tab} onPress={() => git("https://renklitarifler.com/tarifler")}>
            <Ionicons name="restaurant" size={26} color="#9f153e" />
            <Text style={styles.tabMetin}>Tarifler</Text>
          </TouchableOpacity>

          <View style={styles.ortaKapsayici}>
            <TouchableOpacity style={styles.ortaButon} onPress={() => handlePress('tarif')}>
              <Ionicons name="book" size={32} color="#ffffff" />
              <Text style={styles.ortaButonMetin}>TARİF{"\n"}GÖNDER</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.tab} onPress={() => handlePress('hesabim')}>
            <Ionicons name="person" size={26} color="#9f153e" />
            <Text style={styles.tabMetin}>Hesabım</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.tab} onPress={() => git("https://renklitarifler.com/iletisim")}>
            <Ionicons name="mail" size={26} color="#9f153e" />
            <Text style={styles.tabMetin}>İletişim</Text>
          </TouchableOpacity>
        </View>

        <Modal visible={uyariModali || secimModali} transparent animationType="fade">
          <View style={styles.modalArkaPlan}>
            <View style={styles.kutu}>
              <View style={styles.modalIkonDaire}>
                <Ionicons name={uyariModali ? "book" : "person"} size={42} color="#ffffff" />
              </View>
              <Text style={styles.baslik}>{uyariModali ? "Tarif Defterin" : "Hesabım"}</Text>
              <View style={styles.ayrac} />
              <Text style={styles.metin}>Devam etmek için giriş yapmalı veya kayıt olmalısın.</Text>
              <TouchableOpacity style={styles.bordoButon} onPress={() => sayfayiAcPopUp("https://renklitarifler.com/wp-login.php", "Giriş Yap")}>
                <Text style={styles.butonYazi}>Giriş Yap</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.turuncuButon} onPress={() => sayfayiAcPopUp("https://renklitarifler.com/hesabim/?e=kayit", "Kayıt Ol")}>
                <Text style={styles.butonYazi}>Ücretsiz Kayıt Ol</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.vazgec} onPress={() => {setUyariModali(false); setSecimModali(false);}}>
                <Text style={styles.vazgecMetin}>Vazgeç</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <Modal visible={sayfaModali} animationType="slide">
          <SafeAreaView style={{ flex: 1 }}>
            <View style={styles.ustBar}>
              <TouchableOpacity onPress={() => setSayfaModali(false)}><Text style={styles.turuncuYazi}>✕ Kapat</Text></TouchableOpacity>
              <Text style={styles.barBaslik}>{modalBaslik}</Text>
              <View style={{ width: 60 }} />
            </View>
            <WebView 
              ref={modalWebViewRef}
              source={{ uri: modalUrl }} 
              onMessage={(event) => {
                try {
                   const data = JSON.parse(event.nativeEvent.data);
                   if (data.type === 'LOGIN_SUCCESS') {
                     setSayfaModali(false);
                     setLoading(true);
                     setTimeout(() => { webViewRef.current?.reload(); setLoading(false); }, 1500);
                   }
                } catch(e) {}
              }}
              onNavigationStateChange={(nav) => {
                if (!nav.url.includes('wp-login') && nav.url.includes('/hesabim/')) {
                  modalWebViewRef.current?.injectJavaScript(`if(document.body.classList.contains('logged-in')){window.ReactNativeWebView.postMessage(JSON.stringify({type: 'LOGIN_SUCCESS'}));}`);
                }
              }}
              sharedCookiesEnabled={true}
            />
          </SafeAreaView>
        </Modal>

        <SafeAreaView edges={['bottom']} style={{backgroundColor: '#ffffff'}} />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  anaEkran: { flex: 1, backgroundColor: "#ffffff" },
  webAlani: { flex: 1 },
  loadingOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.95)', justifyContent: 'center', alignItems: 'center', zIndex: 999 },
  loadingMetin: { marginTop: 15, color: '#9f153e', fontWeight: 'bold' },
  altMenu: { flexDirection: "row", height: 85, backgroundColor: "#ffffff", borderTopWidth: 1.5, borderTopColor: "#f4f4f4", justifyContent: "space-around", alignItems: "center", paddingBottom: 5 },
  tab: { alignItems: "center", justifyContent: "center", flex: 1 },
  tabMetin: { fontSize: 11.5, color: "#9f153e", fontWeight: "900", marginTop: 4 },
  ortaKapsayici: { alignItems: "center", justifyContent: "center", width: 100, height: 100 },
  ortaButon: { backgroundColor: "#9f153e", width: 76, height: 76, borderRadius: 38, justifyContent: "center", alignItems: "center", elevation: 10, borderWidth: 4, borderColor: "#ffffff", marginTop: -45 },
  ortaButonMetin: { color: "#ffffff", fontSize: 10, fontWeight: "900", textAlign: 'center', lineHeight: 11, marginTop: -3 },
  modalArkaPlan: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", alignItems: "center" },
  kutu: { width: "85%", backgroundColor: "#fff", borderRadius: 30, padding: 25, alignItems: "center" },
  modalIkonDaire: { width: 75, height: 75, borderRadius: 38, backgroundColor: "#9f153e", justifyContent: "center", alignItems: "center", marginBottom: 15 },
  baslik: { fontSize: 24, fontWeight: "900", color: "#9f153e" },
  ayrac: { width: 50, height: 4, backgroundColor: '#e98606', borderRadius: 2, marginVertical: 15 },
  metin: { textAlign: 'center', color: '#555', marginBottom: 25, fontSize: 16, lineHeight: 22 },
  bordoButon: { backgroundColor: "#9f153e", width: "100%", padding: 18, borderRadius: 15, alignItems: "center", marginBottom: 10 },
  turuncuButon: { backgroundColor: "#e98606", width: "100%", padding: 18, borderRadius: 15, alignItems: "center" },
  butonYazi: { color: "#fff", fontWeight: "800", fontSize: 16 },
  vazgec: { marginTop: 15 },
  vazgecMetin: { color: '#bbb', fontWeight: 'bold', fontSize: 14 },
  ustBar: { height: 60, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 15, borderBottomWidth: 1, borderBottomColor: "#eee" },
  barBaslik: { fontSize: 17, fontWeight: "bold", color: "#9f153e" },
  turuncuYazi: { color: "#e98606", fontWeight: "bold" }
});
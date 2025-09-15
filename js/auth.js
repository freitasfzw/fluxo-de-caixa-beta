import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import {
    getAuth,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    setPersistence,
    browserLocalPersistence,
    browserSessionPersistence,
    signOut,
    sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import {
    getFirestore,
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

// Config Firebase
const firebaseConfig = {
    apiKey: "AIzaSyAx8gOqPVeCztlMTWUsh048ejiNaFGnmAY",
    authDomain: "fluxo-de-caixa---base.firebaseapp.com",
    projectId: "fluxo-de-caixa---base",
    storageBucket: "fluxo-de-caixa---base.firebasestorage.app",
    messagingSenderId: "525078400423",
    appId: "1:525078400423:web:812c21c317312354123a82",
    measurementId: "G-LN7JHSJB86"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Login
export async function login(email, senha, lembrar = false) {
    await setPersistence(auth, lembrar ? browserLocalPersistence : browserSessionPersistence);
    return signInWithEmailAndPassword(auth, email, senha);
}

// Logout
export function logout() {
    return signOut(auth).then(() => {
        window.location.href = "login.html";
    });
}

// Reset de senha
export function resetPassword(email) {
    return sendPasswordResetEmail(auth, email);
}

// Protege página
export function protectPage(redirectLogin = "login.html") {
    onAuthStateChanged(auth, (user) => {
        if (!user) window.location.href = redirectLogin;
    });
}

// Redireciona se já logado
export function redirectIfLoggedIn(redirectTo = "index.html") {
    onAuthStateChanged(auth, (user) => {
        if (user) window.location.href = redirectTo;
    });
}

// Pega o cargo do usuário
export async function getUserRole() {
    const user = auth.currentUser;
    if (!user) throw new Error("Usuário não logado");

    try {
        const docRef = doc(db, "usuarios", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return docSnap.data().role || "Desconhecido";
        } else {
            return "Desconhecido";
        }
    } catch (err) {
        console.error("Erro ao buscar role:", err);
        return "Desconhecido";
    }
}

// Permissoes de cada usuario

export const permissions = {
    Administrador: ["sec-pos", "sec-estoque", "sec-caixa", "sec-relatorios", "sec-fechamentos", "sec-config", "sec-ajuda"],
    Gerente: ["sec-pos", "sec-caixa", "sec-relatorios"],
    Caixa: ["sec-pos"]
};

// Pega o nome do usuário
export async function getUserName() {
    const user = auth.currentUser;
    if (!user) throw new Error("Usuário não logado");

    try {
        const docRef = doc(db, "usuarios", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return docSnap.data().name || user.email;
        } else {
            return user.email;
        }
    } catch (err) {
        console.error("Erro ao buscar nome:", err);
        return user.email;
    }
}
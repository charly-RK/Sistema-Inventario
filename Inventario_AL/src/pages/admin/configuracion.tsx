import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
    Bell,
    Moon,
    Sun,
    Globe,
    Lock,
    Database,
    Mail,
    Save,
    RefreshCw,
    Shield,
    Palette
} from "lucide-react";
import ToastService from "@/services/toast";

export default function Configuracion() {
    const [loading, setLoading] = useState(false);
    const [darkMode, setDarkMode] = useState(false);
    const [notifications, setNotifications] = useState(true);
    const [emailNotifications, setEmailNotifications] = useState(false);
    const [autoBackup, setAutoBackup] = useState(true);
    const [language, setLanguage] = useState("es");
    const [stockAlertThreshold, setStockAlertThreshold] = useState("10");
    const [sessionTimeout, setSessionTimeout] = useState("30");

    useEffect(() => {
        // Load settings from localStorage
        const savedDarkMode = localStorage.getItem("darkMode") === "true";
        const savedNotifications = localStorage.getItem("notifications") !== "false";
        const savedEmailNotifications = localStorage.getItem("emailNotifications") === "true";
        const savedAutoBackup = localStorage.getItem("autoBackup") !== "false";
        const savedLanguage = localStorage.getItem("language") || "es";
        const savedStockAlert = localStorage.getItem("stockAlertThreshold") || "10";
        const savedSessionTimeout = localStorage.getItem("sessionTimeout") || "30";

        setDarkMode(savedDarkMode);
        setNotifications(savedNotifications);
        setEmailNotifications(savedEmailNotifications);
        setAutoBackup(savedAutoBackup);
        setLanguage(savedLanguage);
        setStockAlertThreshold(savedStockAlert);
        setSessionTimeout(savedSessionTimeout);

        // Apply dark mode
        if (savedDarkMode) {
            document.documentElement.classList.add("dark");
        }
    }, []);

    const handleDarkModeToggle = (checked: boolean) => {
        setDarkMode(checked);
        localStorage.setItem("darkMode", checked.toString());
        if (checked) {
            document.documentElement.classList.add("dark");
        } else {
            document.documentElement.classList.remove("dark");
        }
        ToastService.success(checked ? "Modo oscuro activado" : "Modo claro activado");
    };

    const handleSaveSettings = () => {
        setLoading(true);

        // Save all settings to localStorage
        localStorage.setItem("notifications", notifications.toString());
        localStorage.setItem("emailNotifications", emailNotifications.toString());
        localStorage.setItem("autoBackup", autoBackup.toString());
        localStorage.setItem("language", language);
        localStorage.setItem("stockAlertThreshold", stockAlertThreshold);
        localStorage.setItem("sessionTimeout", sessionTimeout);

        setTimeout(() => {
            setLoading(false);
            ToastService.success("Configuración guardada correctamente");
        }, 500);
    };

    const handleResetSettings = () => {
        if (confirm("¿Estás seguro de restablecer toda la configuración a los valores predeterminados?")) {
            setDarkMode(false);
            setNotifications(true);
            setEmailNotifications(false);
            setAutoBackup(true);
            setLanguage("es");
            setStockAlertThreshold("10");
            setSessionTimeout("30");

            localStorage.removeItem("darkMode");
            localStorage.removeItem("notifications");
            localStorage.removeItem("emailNotifications");
            localStorage.removeItem("autoBackup");
            localStorage.removeItem("language");
            localStorage.removeItem("stockAlertThreshold");
            localStorage.removeItem("sessionTimeout");

            document.documentElement.classList.remove("dark");
            ToastService.info("Configuración restablecida a valores predeterminados");
        }
    };

    return (
        <div className="flex-1 p-6 space-y-6 bg-gradient-dashboard min-h-screen">
            <div className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight">Configuración</h1>
                <p className="text-muted-foreground">
                    Personaliza la aplicación según tus preferencias
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Apariencia */}
                <Card className="shadow-card">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Palette className="h-5 w-5 text-primary" />
                            Apariencia
                        </CardTitle>
                        <CardDescription>Personaliza la interfaz de usuario</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label htmlFor="dark-mode" className="text-base">Modo Oscuro</Label>
                                <p className="text-sm text-muted-foreground">
                                    Activa el tema oscuro para reducir la fatiga visual
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                {darkMode ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                                <Switch
                                    id="dark-mode"
                                    checked={darkMode}
                                    onCheckedChange={handleDarkModeToggle}
                                />
                            </div>
                        </div>
                        <Separator />
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label htmlFor="language" className="text-base">Idioma</Label>
                                <p className="text-sm text-muted-foreground">
                                    Selecciona el idioma de la interfaz
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Globe className="h-4 w-4" />
                                <Badge variant="secondary">Español</Badge>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Notificaciones */}
                <Card className="shadow-card">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Bell className="h-5 w-5 text-primary" />
                            Notificaciones
                        </CardTitle>
                        <CardDescription>Gestiona tus alertas y notificaciones</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label htmlFor="notifications" className="text-base">Notificaciones del Sistema</Label>
                                <p className="text-sm text-muted-foreground">
                                    Recibe alertas sobre stock bajo y actividades importantes
                                </p>
                            </div>
                            <Switch
                                id="notifications"
                                checked={notifications}
                                onCheckedChange={setNotifications}
                            />
                        </div>
                        <Separator />
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label htmlFor="email-notifications" className="text-base">Notificaciones por Email</Label>
                                <p className="text-sm text-muted-foreground">
                                    Recibe resúmenes diarios por correo electrónico
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Mail className="h-4 w-4" />
                                <Switch
                                    id="email-notifications"
                                    checked={emailNotifications}
                                    onCheckedChange={setEmailNotifications}
                                />
                            </div>
                        </div>
                        <Separator />
                        <div className="space-y-2">
                            <Label htmlFor="stock-alert">Umbral de Alerta de Stock</Label>
                            <div className="flex items-center gap-2">
                                <Input
                                    id="stock-alert"
                                    type="number"
                                    value={stockAlertThreshold}
                                    onChange={(e) => setStockAlertThreshold(e.target.value)}
                                    className="max-w-[120px]"
                                    min="1"
                                />
                                <span className="text-sm text-muted-foreground">unidades</span>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Recibirás alertas cuando el stock esté por debajo de este valor
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Seguridad */}
                <Card className="shadow-card">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="h-5 w-5 text-primary" />
                            Seguridad
                        </CardTitle>
                        <CardDescription>Configuración de seguridad y privacidad</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="session-timeout">Tiempo de Sesión (minutos)</Label>
                            <div className="flex items-center gap-2">
                                <Lock className="h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="session-timeout"
                                    type="number"
                                    value={sessionTimeout}
                                    onChange={(e) => setSessionTimeout(e.target.value)}
                                    className="max-w-[120px]"
                                    min="5"
                                    max="120"
                                />
                            </div>
                            <p className="text-xs text-muted-foreground">
                                La sesión se cerrará automáticamente después de este tiempo de inactividad
                            </p>
                        </div>
                        <Separator />
                        <div className="space-y-2">
                            <Label className="text-base">Cambiar Contraseña</Label>
                            <p className="text-sm text-muted-foreground mb-2">
                                Actualiza tu contraseña regularmente para mayor seguridad
                            </p>
                            <Button variant="outline" className="w-full">
                                <Lock className="h-4 w-4 mr-2" />
                                Cambiar Contraseña
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Sistema */}
                <Card className="shadow-card">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Database className="h-5 w-5 text-primary" />
                            Sistema
                        </CardTitle>
                        <CardDescription>Configuración del sistema y respaldos</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label htmlFor="auto-backup" className="text-base">Respaldo Automático</Label>
                                <p className="text-sm text-muted-foreground">
                                    Realiza copias de seguridad automáticas diariamente
                                </p>
                            </div>
                            <Switch
                                id="auto-backup"
                                checked={autoBackup}
                                onCheckedChange={setAutoBackup}
                            />
                        </div>
                        <Separator />
                        <div className="space-y-2">
                            <Label className="text-base">Información del Sistema</Label>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Versión:</span>
                                    <Badge variant="outline">v1.0.0</Badge>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Base de Datos:</span>
                                    <Badge variant="outline">PostgreSQL</Badge>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-4">
                <Button
                    variant="outline"
                    onClick={handleResetSettings}
                    className="gap-2"
                >
                    <RefreshCw className="h-4 w-4" />
                    Restablecer
                </Button>
                <Button
                    onClick={handleSaveSettings}
                    disabled={loading}
                    className="gap-2"
                >
                    <Save className="h-4 w-4" />
                    {loading ? "Guardando..." : "Guardar Cambios"}
                </Button>
            </div>

            {/* Footer */}
            <div className="pt-8 pb-4">
                <Separator className="mb-4" />
                <p className="text-center text-sm text-muted-foreground">
                    Desarrollado por <span className="font-semibold text-primary">Risk - keep</span>
                </p>
            </div>
        </div>
    );
}

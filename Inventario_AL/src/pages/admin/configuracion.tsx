import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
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
    Palette,
    HelpCircle,
    BookOpen,
    AlertCircle,
    CheckCircle2,
    ChevronDown,
    ChevronUp
} from "lucide-react";
import ToastService from "@/services/toast";
import { useSessionTimeout } from "@/hooks/useSessionTimeout";
import { ChangePasswordModal } from "@/components/configuracion/change-password-modal";

export default function Configuracion() {
    const [loading, setLoading] = useState(false);
    const [darkMode, setDarkMode] = useState(false);
    const [notifications, setNotifications] = useState(true);
    const [emailNotifications, setEmailNotifications] = useState(false);
    const [autoBackup, setAutoBackup] = useState(true);
    const [language, setLanguage] = useState("es");
    const [stockAlertThreshold, setStockAlertThreshold] = useState("10");
    const [sessionTimeout, setSessionTimeout] = useState("30");
    const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
    const [showGuide, setShowGuide] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);

    // Activar timeout de sesión
    useSessionTimeout(parseInt(sessionTimeout) || 30);

    useEffect(() => {
        // Cargar configuracion desde localStorage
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

        // Aplicar modo oscuro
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

        // Guardar todas las configuraciones en localStorage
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
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Configuración</h1>
                    <p className="text-muted-foreground">
                        Personaliza la aplicación según tus preferencias
                    </p>
                </div>
                <div className="flex items-center gap-2">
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
                            <Label htmlFor="session-timeout">Tiempo de Sesión</Label>
                            <div className="flex items-center gap-2">
                                <Lock className="h-4 w-4 text-muted-foreground" />
                                <Select
                                    value={sessionTimeout}
                                    onValueChange={setSessionTimeout}
                                >
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue placeholder="Selecciona tiempo" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="1">1 minuto</SelectItem>
                                        <SelectItem value="15">15 minutos</SelectItem>
                                        <SelectItem value="30">30 minutos</SelectItem>
                                        <SelectItem value="60">1 hora</SelectItem>
                                    </SelectContent>
                                </Select>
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
                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={() => setShowPasswordModal(true)}
                            >
                                <Lock className="h-4 w-4 mr-2" />
                                Cambiar Contraseña
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Sistema */}
                {/* <Card className="shadow-card">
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
                </Card> */}
            </div>

            {/* Ayuda y Soporte */}
            <Card className="shadow-card mt-6">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <HelpCircle className="h-5 w-5 text-primary" />
                        Ayuda y Soporte
                    </CardTitle>
                    <CardDescription>Guía rápida y preguntas frecuentes del sistema</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Guía Rápida - Colapsable */}
                    <div className="border rounded-lg overflow-hidden">
                        <button
                            onClick={() => setShowGuide(!showGuide)}
                            className="w-full p-4 text-left hover:bg-accent/50 transition-colors flex items-center justify-between"
                        >
                            <div className="flex items-center gap-2">
                                <BookOpen className="h-5 w-5 text-primary" />
                                <h3 className="font-semibold text-lg">Guía Rápida</h3>
                            </div>
                            {showGuide ? (
                                <ChevronUp className="h-4 w-4 text-muted-foreground" />
                            ) : (
                                <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            )}
                        </button>
                        {showGuide && (
                            <div className="p-4 border-t bg-accent/20">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="p-3 border rounded-lg space-y-2 bg-background">
                                        <h4 className="font-medium flex items-center gap-2 text-sm">
                                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                                            Gestión de Productos
                                        </h4>
                                        <p className="text-xs text-muted-foreground">
                                            • Crear, editar y eliminar productos<br />
                                            • Gestionar stock y ubicaciones<br />
                                            • Transferir entre bodegas<br />
                                            • Exportar reportes en PDF/Excel
                                        </p>
                                    </div>

                                    <div className="p-3 border rounded-lg space-y-2 bg-background">
                                        <h4 className="font-medium flex items-center gap-2 text-sm">
                                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                                            Ventas
                                        </h4>
                                        <p className="text-xs text-muted-foreground">
                                            • Registrar ventas con múltiples productos<br />
                                            • Búsqueda rápida de clientes<br />
                                            • Generar facturas automáticamente<br />
                                            • Historial completo de transacciones
                                        </p>
                                    </div>

                                    <div className="p-3 border rounded-lg space-y-2 bg-background">
                                        <h4 className="font-medium flex items-center gap-2 text-sm">
                                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                                            Reportes
                                        </h4>
                                        <p className="text-xs text-muted-foreground">
                                            • Reporte de ventas por período<br />
                                            • Stock bajo y alertas<br />
                                            • Movimientos de inventario<br />
                                            • Exportación a Excel/PDF
                                        </p>
                                    </div>

                                    <div className="p-3 border rounded-lg space-y-2 bg-background">
                                        <h4 className="font-medium flex items-center gap-2 text-sm">
                                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                                            Usuarios y Seguridad
                                        </h4>
                                        <p className="text-xs text-muted-foreground">
                                            • Gestión de roles y permisos<br />
                                            • Datos cifrados con AES-256<br />
                                            • Sesiones seguras con JWT<br />
                                            • Historial de actividades
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <Separator />

                    {/* Preguntas Frecuentes */}
                    <div className="space-y-3">
                        <div className="flex items-center gap-2 mb-3">
                            <AlertCircle className="h-5 w-5 text-primary" />
                            <h3 className="font-semibold text-lg">Preguntas Frecuentes</h3>
                        </div>

                        <div className="space-y-2">
                            {[
                                {
                                    question: "¿Cómo puedo cambiar mi contraseña?",
                                    answer: "Ve a la sección 'Seguridad' en esta página y haz clic en 'Cambiar Contraseña'. También puedes actualizar tu contraseña desde tu perfil de usuario."
                                },
                                {
                                    question: "¿Qué significa el cifrado AES-256?",
                                    answer: "Es un estándar de cifrado militar que protege tus datos almacenados en el navegador. Esto significa que tu información de sesión (token, usuario, permisos) está cifrada y no puede ser leída fácilmente por terceros."
                                },
                                {
                                    question: "¿Cómo exporto un reporte?",
                                    answer: "En cualquier página de reportes (Ventas, Stock Bajo, Movimientos), encontrarás botones para exportar en formato PDF o Excel. Haz clic en el botón correspondiente y el archivo se descargará automáticamente."
                                },
                                {
                                    question: "¿Qué hago si el stock está bajo?",
                                    answer: "El sistema te alertará automáticamente cuando un producto esté por debajo del umbral configurado. Ve a 'Productos' para ver los productos con stock bajo y realiza una compra o transferencia desde 'Compras'."
                                },
                                {
                                    question: "¿Cómo transfiero productos entre bodegas?",
                                    answer: "En la página de 'Productos', selecciona el producto que deseas transferir y haz clic en el botón de transferencia. Selecciona la bodega de origen, destino y la cantidad."
                                },
                                {
                                    question: "¿Puedo recuperar mi contraseña si la olvido?",
                                    answer: "Sí, en la página de login hay una opción 'Olvidé mi contraseña'. Ingresa tu correo electrónico y recibirás instrucciones para restablecerla."
                                }
                            ].map((faq, index) => (
                                <div key={index} className="border rounded-lg overflow-hidden">
                                    <button
                                        onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                                        className="w-full p-4 text-left hover:bg-accent/50 transition-colors flex items-center justify-between"
                                    >
                                        <span className="font-medium">{faq.question}</span>
                                        {expandedFaq === index ? (
                                            <ChevronUp className="h-4 w-4 text-muted-foreground" />
                                        ) : (
                                            <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                        )}
                                    </button>
                                    {expandedFaq === index && (
                                        <div className="p-4 pt-0 text-sm text-muted-foreground border-t">
                                            {faq.answer}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    <Separator />

                    {/* Solución de Problemas */}
                    <div className="space-y-3">
                        <h3 className="font-semibold text-lg">Solución de Problemas Comunes</h3>

                        <div className="space-y-3 text-sm">
                            <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 rounded-lg">
                                <p className="font-medium text-amber-900 dark:text-amber-100 mb-1">
                                    Error: "Sesión expirada"
                                </p>
                                <p className="text-amber-800 dark:text-amber-200">
                                    <strong>Solución:</strong> Tu sesión ha caducado por inactividad. Vuelve a iniciar sesión.
                                    Puedes ajustar el tiempo de sesión en la sección 'Seguridad' de esta página.
                                </p>
                            </div>

                            <div className="p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-lg">
                                <p className="font-medium text-blue-900 dark:text-blue-100 mb-1">
                                    Los datos no se guardan
                                </p>
                                <p className="text-blue-800 dark:text-blue-200">
                                    <strong>Solución:</strong> Asegúrate de hacer clic en "Guardar Cambios" después de modificar cualquier configuración.
                                    Verifica que tengas permisos suficientes para realizar la acción.
                                </p>
                            </div>


                        </div>
                    </div>

                    <Separator />

                    {/* Información de Contacto */}
                    <div className="text-center space-y-2 p-4 bg-accent/30 rounded-lg">
                        <p className="text-sm font-medium">¿Necesitas más ayuda?</p>
                        <p className="text-xs text-muted-foreground">
                            Contacta al administrador del sistema o consulta la documentación técnica completa.
                        </p>
                       
                    </div>
                </CardContent>
            </Card>

            {/* Pie de pagina */}
            <div className="pt-8 pb-4">
                <Separator className="mb-4" />
                <p className="text-center text-sm text-muted-foreground">
                    Desarrollado por <span className="font-semibold text-primary">Risk - keep</span>
                </p>
            </div>

            {/* Modal de Cambio de Contraseña */}
            <ChangePasswordModal
                open={showPasswordModal}
                onOpenChange={setShowPasswordModal}
            />
        </div>
    );
}

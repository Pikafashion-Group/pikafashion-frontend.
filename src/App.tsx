import AppLayout from "@/components/layout/app-layout";
import CalendarPage from "@/pages/main/calendar";
import EcommercePage from "@/pages/main/dashboard/ecommerce";
import BusinessModule from "@/pages/main/business-module";
import ProductsPage from "@/pages/main/products";
import InventoryPage from "@/pages/main/inventory";
import FormElementsPage from "@/pages/main/forms/form-elements";
import { BlankPage, Error404Page } from "@/pages/main/pages";
import SettingsPage, { MyProfilePage } from "@/pages/main/profile";
import BasicTablesPage from "@/pages/main/tables/basic-tables";
import { AuthLayout, ResetPasswordPage, SignInPage, SignUpPage } from "@/pages/others/auth";
import BarChartPage from "@/pages/others/charts/bar-chart";
import LineChartPage from "@/pages/others/charts/line-chart";
import Alerts from "@/pages/others/ui-elements/alerts";
import Avatars from "@/pages/others/ui-elements/avatars";
import Badges from "@/pages/others/ui-elements/badges";
import Buttons from "@/pages/others/ui-elements/buttons";
import Images from "@/pages/others/ui-elements/images";
import Videos from "@/pages/others/ui-elements/videos";
import "flatpickr/dist/flatpickr.css";
import { Route, Routes } from "react-router";

export default function App() {
  return (
    <Routes>
      {/* Diseño del panel principal */}
      <Route element={<AppLayout />}>
        <Route index element={<EcommercePage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/inventory" element={<InventoryPage />} />
        <Route path="/orders" element={<BusinessModule title="Pedidos" description="Da seguimiento a los pedidos de clientes." />} />

        {/* Otras páginas */}
        <Route path="/profile" element={<MyProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/settings/security" element={<SettingsPage />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/blank" element={<BlankPage />} />

        {/* Formularios */}
        <Route path="/form-elements" element={<FormElementsPage />} />

        {/* Tablas */}
        <Route path="/basic-tables" element={<BasicTablesPage />} />

        {/* Elementos de interfaz */}
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/avatars" element={<Avatars />} />
        <Route path="/badge" element={<Badges />} />
        <Route path="/buttons" element={<Buttons />} />
        <Route path="/images" element={<Images />} />
        <Route path="/videos" element={<Videos />} />

        {/* Gráficas */}
        <Route path="/line-chart" element={<LineChartPage />} />
        <Route path="/bar-chart" element={<BarChartPage />} />
      </Route>

      {/* Diseño de autenticación */}
      <Route element={<AuthLayout />}>
        <Route path="/signin" element={<SignInPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      {/* Páginas de ancho completo, error y estado */}
      <Route path="/error-404" element={<Error404Page />} />

      {/* Ruta alternativa */}
      <Route path="*" element={<Error404Page />} />
    </Routes>
  );
}

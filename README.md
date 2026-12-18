# Ventas Feria Navideña

Web para anotar las ventas de la feria desde el celular: login, venta por toques o por voz,
total del día y total de la temporada. Usa React + Vite y Supabase.

## 1. Conectar Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. En **SQL Editor**, pega y ejecuta todo el archivo [`supabase/schema.sql`](supabase/schema.sql).
3. En **Authentication → Users → Add user**, crea el usuario de tu mamá (correo + contraseña,
   marca "Auto Confirm User"). No hay registro público: solo entran los usuarios que crees tú.
4. Copia `.env.example` como `.env` y completa con los datos de **Project Settings → API Keys**:

   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxx
   ```

## 2. Usar en tu computador

```
npm install
npm run dev
```

## 3. Publicar (para usarla desde el celular)

Súbela a Vercel o Netlify y agrega las mismas dos variables `VITE_SUPABASE_...` en la
configuración del sitio. El dictado por voz necesita **https** (lo dan esos servicios) y
funciona en Chrome (Android) y Safari (iPhone).

## Cómo funciona

- **Vender**: toca los productos (o el botón 🎤 y di "dos empanadas de queso y una bebida"),
  revisa la venta y toca **Registrar**. Calcula el vuelto con "Paga con".
- **Día**: total del día, cantidades por producto y lista de ventas (se pueden borrar).
  Las flechas cambian de día.
- **Resumen**: total de todos los días, total por día y por producto.
- **Sin internet**: la venta se guarda en el teléfono y se sube sola al volver la señal.

Precios y productos: [`src/productos.js`](src/productos.js). Un cambio de precio solo afecta las
ventas nuevas; las anteriores guardan el precio con que se vendieron.

**Productos por usuario:** cada usuario ve una lista (`CATALOGOS` en `src/productos.js`). Sin
configurar nada ve la lista `feria`. Para darle la lista `papas`, ejecuta en el SQL Editor y
luego pídele que salga y vuelva a entrar:

```sql
update auth.users
set raw_app_meta_data = raw_app_meta_data || '{"catalogo": "papas"}'
where email = 'correo@ejemplo.com';
```

**Sopaipillas:** $400 cada una o 3 por $1.000. La promoción se calcula dentro de cada venta:
4 sopaipillas en una venta = $1.400, pero 3 clientes distintos que compran 1 cada uno = $400 c/u
($1.200 en total). Para otra promoción, agrega `promo: { cantidad, precio }` al producto.

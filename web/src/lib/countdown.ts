// CHG-039: true = popup đếm ngược đang mở; các popup khác đợi đóng nó rồi mới hiện.
// Để riêng khỏi file component: Vite chỉ tải nóng được file chỉ xuất component.
import { createContext } from "react";

export const CountdownOpenContext = createContext(false);

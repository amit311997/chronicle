import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import {
  Activity, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Award, Bell, Bird, BookOpen, Bot, Building, Calendar, Camera,
  ChartColumn, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, CircleArrowUp, CircleCheck, CircleX, ClipboardCheck,
  ClipboardList, Clock, Columns2, Columns3, Columns4, Copy, Download, Eye, ExternalLink, File, FileDown, FileImage, FilePlay,
  FileSpreadsheet, FileText, Film, Flower2, FolderOpen, GalleryHorizontal, Gauge, Globe, GripVertical, Handshake, HardHat,
  Heading2, House, Image, ImagePlus, Info, Italic, KeyRound, Landmark, Layers, LayoutDashboard, LayoutGrid, Leaf, Lightbulb,
  Link, List, ListOrdered, LogIn, LogOut, Mail, Map, MapPin, Megaphone, Menu, MessageCircle, Mic, Microscope, Minus, Mountain,
  Newspaper, Palette, Paperclip, Pencil, Phone, Play, Plus, Power, Printer, Puzzle, Quote, RefreshCw, RemoveFormatting, Rocket,
  Rows3, Save, Scale, Search, Send, SendHorizontal, Settings, Share2, ShieldCheck, Smartphone, Sparkles, Sprout, Square, Star,
  Table, Target, Trash, TreeDeciduous, Trees, Type, Underline, Undo2, Upload, UserCheck, Users, Video, X,
  EyeOff, TextAlignStart, TextAlignCenter, TextAlignEnd, Heading3, Bold, Strikethrough, PanelTop, SeparatorHorizontal,
  FileArchive, Presentation, LayoutTemplate, PanelsTopLeft, BadgeCheck, TreePine, Droplets, CalendarDays, ArrowUpRight,
  MessageSquareText, Paintbrush, Pilcrow, ChartPie, ChartLine, TrendingUp, WifiOff, CopyPlus, CircleUser, Redo2, Expand,
  Shuffle, Dices, Trophy, Funnel, Sun, Moon, Languages, History,
} from 'lucide-static';

const ICONS: Record<string, string> = {
  activity: Activity, 'arrow-down': ArrowDown, 'arrow-left': ArrowLeft, 'arrow-right': ArrowRight, 'arrow-up': ArrowUp, award: Award,
  bell: Bell, bird: Bird, book: BookOpen, bot: Bot, building: Building, calendar: Calendar, camera: Camera, chart: ChartColumn,
  check: Check, 'chevron-down': ChevronDown, 'chevron-left': ChevronLeft, 'chevron-right': ChevronRight, 'chevron-up': ChevronUp,
  update: CircleArrowUp, 'check-circle': CircleCheck, 'x-circle': CircleX, 'clipboard-check': ClipboardCheck, clipboard: ClipboardList,
  clock: Clock, 'cols-2': Columns2, 'cols-3': Columns3, 'cols-4': Columns4, copy: Copy, download: Download, eye: Eye,
  external: ExternalLink, file: File, pdf: FileDown, 'file-image': FileImage, 'file-video': FilePlay, excel: FileSpreadsheet,
  'file-text': FileText, film: Film, flower: Flower2, folder: FolderOpen, gallery: GalleryHorizontal, gauge: Gauge, globe: Globe,
  grip: GripVertical, handshake: Handshake, 'hard-hat': HardHat, heading: Heading2, home: House, image: Image, 'image-plus': ImagePlus,
  info: Info, italic: Italic, key: KeyRound, landmark: Landmark, layers: Layers, dashboard: LayoutDashboard, grid: LayoutGrid,
  leaf: Leaf, idea: Lightbulb, link: Link, list: List, 'list-ordered': ListOrdered, login: LogIn, logout: LogOut, mail: Mail,
  map: Map, pin: MapPin, megaphone: Megaphone, menu: Menu, chat: MessageCircle, mic: Mic, microscope: Microscope, minus: Minus,
  mountain: Mountain, newspaper: Newspaper, palette: Palette, attach: Paperclip, edit: Pencil, phone: Phone, play: Play, plus: Plus,
  power: Power, print: Printer, puzzle: Puzzle, quote: Quote, refresh: RefreshCw, 'clear-format': RemoveFormatting, rocket: Rocket,
  rows: Rows3, save: Save, scale: Scale, search: Search, send: Send, 'send-h': SendHorizontal, settings: Settings, share: Share2,
  shield: ShieldCheck, phone2: Smartphone, sparkles: Sparkles, sprout: Sprout, square: Square, star: Star, table: Table,
  target: Target, trash: Trash, tree: TreeDeciduous, trees: Trees, type: Type, underline: Underline, undo: Undo2, upload: Upload,
  'user-check': UserCheck, users: Users, video: Video, x: X,
  'eye-off': EyeOff, 'align-left': TextAlignStart, 'align-center': TextAlignCenter, 'align-right': TextAlignEnd, h3: Heading3,
  bold: Bold, strike: Strikethrough, banner: PanelTop, divider: SeparatorHorizontal, archive: FileArchive, slides: Presentation,
  template: LayoutTemplate, layout: PanelsTopLeft, badge: BadgeCheck, pine: TreePine, water: Droplets, 'calendar-days': CalendarDays,
  'arrow-up-right': ArrowUpRight, 'msg-text': MessageSquareText, brush: Paintbrush, para: Pilcrow, pie: ChartPie, line: ChartLine,
  trend: TrendingUp, 'wifi-off': WifiOff, duplicate: CopyPlus, user: CircleUser, redo: Redo2, expand: Expand,
  shuffle: Shuffle, dice: Dices, trophy: Trophy, filter: Funnel, sun: Sun, moon: Moon, languages: Languages, history: History,
};

const cache: Record<string, SafeHtml> = {};

/** Inline SVG icon (Lucide, ISC licence). Inherits `color`; size defaults to 1.15em. */
@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
  host: {
    class: 'app-icon',
    'aria-hidden': 'true',
    '[innerHTML]': 'svg()',
    '[style.width]': 'dim()',
    '[style.height]': 'dim()',
    '[style.--sw]': 'stroke()',
  },
  styles: [`
    :host { display:inline-flex; flex:none; vertical-align:-.18em; line-height:0 }
    :host ::ng-deep svg { width:100%; height:100%; stroke-width: var(--sw, 2) }
  `],
})
export class IconComponent {
  private san = inject(DomSanitizer);
  name = input.required<string>();
  size = input<number | string | null>(null);
  stroke = input<number>(2);

  dim = computed(() => {
    const s = this.size();
    return s == null ? '1.15em' : typeof s === 'number' ? `${s}px` : s;
  });

  svg = computed(() => {
    const n = this.name();
    return (cache[n] ??= this.san.bypassSecurityTrustHtml((ICONS[n] || ICONS['square']).replace(/\s(width|height)="24"/g, '')));
  });
}

export const ICON_NAMES = Object.keys(ICONS);

import {
  Home,
  Users,
  Calendar,
  Wallet,
  Trophy,
  UserCircle,
  GraduationCap,
  FileText,
  Clock,
  Megaphone,
  Settings as SettingsIcon,
  LucideIcon,
} from 'lucide-react';
import { UserRole } from '../types';

export interface NavItem {
  id: string;
  icon: LucideIcon;
  label: string;
  shortLabel: string;
  description: string;
  roles: UserRole[];
  mobilePrimaryFor?: UserRole[];
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'home',
    icon: Home,
    label: 'Início',
    shortLabel: 'Início',
    description: 'Painel principal e chamadas de hoje',
    roles: [UserRole.ADMIN, UserRole.PROFESSOR, UserRole.STUDENT],
    mobilePrimaryFor: [UserRole.ADMIN, UserRole.PROFESSOR, UserRole.STUDENT],
  },
  {
    id: 'events',
    icon: Megaphone,
    label: 'Mural de Eventos',
    shortLabel: 'Eventos',
    description: 'Campeonatos, avisos e festivais',
    roles: [UserRole.ADMIN, UserRole.PROFESSOR, UserRole.STUDENT],
    mobilePrimaryFor: [UserRole.STUDENT],
  },
  {
    id: 'members',
    icon: Users,
    label: 'Alunos',
    shortLabel: 'Alunos',
    description: 'Cadastros, faixas e aprovações',
    roles: [UserRole.ADMIN, UserRole.PROFESSOR],
    mobilePrimaryFor: [UserRole.ADMIN, UserRole.PROFESSOR],
  },
  {
    id: 'classes',
    icon: Calendar,
    label: 'Agenda',
    shortLabel: 'Agenda',
    description: 'Grade semanal e aulas especiais',
    roles: [UserRole.ADMIN, UserRole.PROFESSOR],
    mobilePrimaryFor: [UserRole.ADMIN, UserRole.PROFESSOR],
  },
  {
    id: 'finance',
    icon: Wallet,
    label: 'Financeiro',
    shortLabel: 'Financeiro',
    description: 'Controle de mensalidades e PIX',
    roles: [UserRole.ADMIN],
    mobilePrimaryFor: [UserRole.ADMIN],
  },
  {
    id: 'reports',
    icon: FileText,
    label: 'Relatórios',
    shortLabel: 'Relatórios',
    description: 'Frequência mensal, PDF e Excel',
    roles: [UserRole.ADMIN, UserRole.PROFESSOR],
    mobilePrimaryFor: [UserRole.PROFESSOR],
  },
  {
    id: 'history',
    icon: Clock,
    label: 'Histórico',
    shortLabel: 'Histórico',
    description: 'Registro completo de treinos',
    roles: [UserRole.STUDENT],
    mobilePrimaryFor: [UserRole.STUDENT],
  },
  {
    id: 'graduation',
    icon: GraduationCap,
    label: 'Exame de Faixa',
    shortLabel: 'Faixas',
    description: 'Conteúdo técnico e graduações',
    roles: [UserRole.ADMIN, UserRole.PROFESSOR, UserRole.STUDENT],
    mobilePrimaryFor: [UserRole.STUDENT],
  },
  {
    id: 'ranking',
    icon: Trophy,
    label: 'Conquistas',
    shortLabel: 'Conquistas',
    description: 'Pontuação e destaques do dojô',
    roles: [UserRole.ADMIN, UserRole.PROFESSOR, UserRole.STUDENT],
  },
  {
    id: 'family',
    icon: Users,
    label: 'Minha Família',
    shortLabel: 'Família',
    description: 'Gerenciar dependentes vinculados',
    roles: [UserRole.STUDENT],
  },
  {
    id: 'profile',
    icon: UserCircle,
    label: 'Dados Pessoais',
    shortLabel: 'Perfil',
    description: 'Cadastro, senha e biometria',
    roles: [UserRole.ADMIN, UserRole.PROFESSOR, UserRole.STUDENT],
  },
  {
    id: 'settings',
    icon: SettingsIcon,
    label: 'Configurações',
    shortLabel: 'Ajustes',
    description: 'Chave PIX e preferências do dojô',
    roles: [UserRole.ADMIN],
  },
];

export function getNavItemsForRole(role: UserRole): NavItem[] {
  return NAV_ITEMS.filter((item) => item.roles.includes(role));
}

export function getMobilePrimaryItems(role: UserRole): NavItem[] {
  return NAV_ITEMS.filter(
    (item) => item.roles.includes(role) && item.mobilePrimaryFor?.includes(role)
  ).slice(0, 4);
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case UserRole.ADMIN:
      return 'Administrador';
    case UserRole.PROFESSOR:
      return 'Professor';
    case UserRole.STUDENT:
      return 'Aluno';
    default:
      return role;
  }
}

import BigNumber from 'bignumber.js';
import moment from 'moment';

export class Utils {
    static getFormattedNumber(value: number): string {
        return new BigNumber(value).toFormat(2, BigNumber.ROUND_DOWN, {
            decimalSeparator: '.',
            groupSeparator: '',
        });
    }
}

export class DateUtils {
    static isOlderThanNDays(dateString: string, days: number): boolean {
        const today = moment();
        const createdDate = moment(dateString);
        const diffDays = today.diff(createdDate, 'days');
        return diffDays > days;
    }
}

export function downloadFile(data: Blob, filename: string): void {
    const blob = new Blob([data], { type: data.type });
    const url = window.URL.createObjectURL(blob);

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.click();

    // Limpia el objeto URL para evitar fugas de memoria
    window.URL.revokeObjectURL(url);
}

export function generateRandomString(length: number = 10): string {
    const characters =
        'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    return Array.from(
        { length },
        () => characters[Math.floor(Math.random() * characters.length)]
    ).join('');
}

export function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    });
}

export function formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-ES', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value);
}

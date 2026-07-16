import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AddressSchema } from '../common/schemas/address.schema';
import { AddressDto } from './dto/address.dto';

@Injectable()
export class AddressService {
    private readonly logger = new Logger(AddressService.name);

    constructor(
        @InjectRepository(AddressSchema)
        private readonly addressRepository: Repository<AddressSchema>,
    ) {}

    async create(addressDto: AddressDto): Promise<AddressSchema> {
        this.logger.log('Creando nueva dirección');
        if (addressDto.isDefault) {
            await this.resetDefaultAddresses(addressDto.idUser);
        }

        // Simulación de geocodificación si no se proporcionan coordenadas
        let lat = addressDto.latitude;
        let lng = addressDto.longitude;

        if (lat === undefined || lng === undefined) {
            const geocodeResult = this.mockGeocode(addressDto.address);
            lat = geocodeResult.latitude;
            lng = geocodeResult.longitude;
        }

        const newAddress = this.addressRepository.create({
            ...addressDto,
            latitude: lat,
            longitude: lng,
            status: 'A',
        });

        return this.addressRepository.save(newAddress);
    }

    private mockGeocode(address: string): { latitude: number; longitude: number } {
        const mockCoordinates: Record<string, { lat: number; lng: number }> = {
            'quito': { lat: -0.180653, lng: -78.467834 },
            'guayaquil': { lat: -2.189412, lng: -79.889043 },
            'manta': { lat: -0.962124, lng: -80.712712 },
            'ambato': { lat: -1.249080, lng: -78.616070 }
        };

        let selected = { lat: -0.180653, lng: -78.467834 }; // Quito por defecto
        const addressLower = address.toLowerCase();

        for (const key in mockCoordinates) {
            if (addressLower.includes(key)) {
                selected = mockCoordinates[key];
                break;
            }
        }
        return { latitude: selected.lat, longitude: selected.lng };
    }

    async findByUser(idUser: string): Promise<AddressSchema[]> {
        return this.addressRepository.find({ where: { idUser, status: 'A' } });
    }

    async findOne(id: string): Promise<AddressSchema> {
        const address = await this.addressRepository.findOne({ where: { id, status: 'A' } });
        if (!address) {
            throw new NotFoundException(`Dirección con ID ${id} no encontrada`);
        }
        return address;
    }

    async checkGeofence(lat: number, lng: number): Promise<{ inside: boolean; zoneName: string; shippingFee: number }> {
        // Geocerca Quito: latitud entre -0.35 y -0.05, longitud entre -78.60 y -78.40
        const isInsideQuito = lat >= -0.35 && lat <= -0.05 && lng >= -78.60 && lng <= -78.40;
        return {
            inside: isInsideQuito,
            zoneName: isInsideQuito ? 'Quito Urbano' : 'Fuera de Cobertura Principal',
            shippingFee: isInsideQuito ? 2.50 : 5.00
        };
    }

    async calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): Promise<{ distanceKm: number; shippingFee: number }> {
        const R = 6371; // Radio de la Tierra en km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distanceKm = R * c;
        const shippingFee = 1.50 + (distanceKm * 0.50); // Tarifa base de $1.50 + $0.50 por km

        return {
            distanceKm: Number(distanceKm.toFixed(2)),
            shippingFee: Number(shippingFee.toFixed(2))
        };
    }

    private async resetDefaultAddresses(idUser: string): Promise<void> {
        await this.addressRepository.update(
            { idUser, isDefault: true },
            { isDefault: false }
        );
    }
}

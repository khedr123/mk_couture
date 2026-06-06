import 'package:cloud_firestore/cloud_firestore.dart';

class Reservation {
  final String date,
      name,
      price,
      paid,
      remaining,
      p1,
      p2,
      sedr,
      west,
      hansh,
      dra3;

  Reservation({
    required this.price,
    required this.paid,
    required this.remaining,
    required this.date,
    required this.name,
    required this.p1,
    required this.p2,
    required this.sedr,
    required this.west,
    required this.hansh,
    required this.dra3,
  });

  factory Reservation.fromMap(Map<String, dynamic> map) {
    return Reservation(
      date: map['date'] ?? '',
      name: map['customerName'] ?? '',
      price: map['price'] ?? '',
      paid: map['paid'] ?? '',
      remaining: map['remaining'] ?? '',
      p1: map['phone1'] ?? '',
      p2: map['phone2'] ?? '',
      sedr: map['sedrSize'] ?? '',
      west: map['westSize'] ?? '',
      hansh: map['hanshSize'] ?? '',
      dra3: map['dra3Size'] ?? '',
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'date': date,
      'customerName': name,
      'price': price,
      'paid': paid,
      'remaining': remaining,
      'phone1': p1,
      'phone2': p2,
      'sedrSize': sedr,
      'westSize': west,
      'hanshSize': hansh,
      'dra3Size': dra3,
    };
  }
}

class Dress {
  final String id, name, price, imageUrl;
  final List<Reservation> reservations;

  Dress({
    required this.price,
    required this.id,
    required this.name,
    required this.imageUrl,
    required this.reservations,
  });

  factory Dress.fromFirestore(DocumentSnapshot doc) {
    final data = doc.data() as Map<String, dynamic>;
    final rawReservations = data['reservedDates'] as List? ?? [];
    final reservations = rawReservations
        .map((item) {
          if (item is Map<String, dynamic>) return Reservation.fromMap(item);
          if (item is Map) {
            return Reservation.fromMap(Map<String, dynamic>.from(item));
          }
          if (item is String) {
            // Legacy/invalid rows that store only date string.
            return Reservation(
              date: item,
              name: '',
              price: '',
              paid: '',
              remaining: '',
              p1: '',
              p2: '',
              sedr: '',
              west: '',
              hansh: '',
              dra3: '',
            );
          }
          return null;
        })
        .whereType<Reservation>()
        .toList();

    return Dress(
      id: doc.id,
      name: data['name'] ?? '',
      price: data['price'] ?? '',
      imageUrl: data['imageUrl'] ?? '',
      reservations: reservations,
    );
  }
}

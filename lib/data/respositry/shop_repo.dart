import 'package:cloud_firestore/cloud_firestore.dart';

import '../models/dress_model.dart';

class ShopRepository {
  final FirebaseFirestore _db = FirebaseFirestore.instance;

  Stream<List<Dress>> getDresses() {
    return _db
        .collection('dresses')
        .snapshots()
        .map(
          (snap) => snap.docs.map((doc) => Dress.fromFirestore(doc)).toList(),
        );
  }

  Future<void> addReservation(String dressId, Reservation res) async {
    final ref = _db.collection('dresses').doc(dressId);
    final entry = res.toMap();

    try {
      await ref.update({
        'reservedDates': FieldValue.arrayUnion([entry]),
      });
    } on FirebaseException catch (e) {
      // arrayUnion fails if reservedDates is missing or not an array — append via transaction.
      if (e.code != 'not-found' &&
          e.code != 'failed-precondition' &&
          e.code != 'invalid-argument') {
        rethrow;
      }
      await _db.runTransaction((transaction) async {
        final snap = await transaction.get(ref);
        if (!snap.exists) {
          throw StateError('Dress not found');
        }
        final data = snap.data()!;
        final raw = data['reservedDates'];
        final list = raw is List ? List<dynamic>.from(raw) : <dynamic>[];
        list.add(entry);
        transaction.update(ref, {'reservedDates': list});
      });
    }
  }

  /// Removes the first entry in [reservedDates] that matches [res] (same fields as [Reservation.toMap]).
  Future<void> removeReservation(String dressId, Reservation res) async {
    final ref = _db.collection('dresses').doc(dressId);
    final target = res.toMap();
    await _db.runTransaction((transaction) async {
      final snap = await transaction.get(ref);
      if (!snap.exists) return;
      final data = snap.data()!;
      final raw = data['reservedDates'] as List? ?? [];
      final newList = <dynamic>[];
      var removed = false;
      for (final item in raw) {
        if (item is String) {
          newList.add(item);
          continue;
        }
        if (item is Map) {
          final m = Map<String, dynamic>.from(item);
          if (!removed && _reservationMapsEqual(m, target)) {
            removed = true;
            continue;
          }
          newList.add(m);
        }
      }
      transaction.update(ref, {'reservedDates': newList});
    });
  }
}

bool _reservationMapsEqual(Map<String, dynamic> a, Map<String, dynamic> b) {
  return a['date'] == b['date'] &&
      a['customerName'] == b['customerName'] &&
      a['price'] == b['price'] &&
      a['paid'] == b['paid'] &&
      a['remaining'] == b['remaining'] &&
      a['phone1'] == b['phone1'] &&
      a['phone2'] == b['phone2'] &&
      a['sedrSize'] == b['sedrSize'] &&
      a['westSize'] == b['westSize'] &&
      a['hanshSize'] == b['hanshSize'] &&
      a['dra3Size'] == b['dra3Size'];
}

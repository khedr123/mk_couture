import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:mk/data/respositry/shop_repo.dart';
import '../data/models/dress_model.dart';

class DressState {
  final List<Dress> dresses;
  final bool isLoading;
  DressState({this.dresses = const [], this.isLoading = false});
}

class DressCubit extends Cubit<DressState> {
  final ShopRepository _repo;
  DressCubit(this._repo) : super(DressState(isLoading: true)) {
    _repo.getDresses().listen((list) => emit(DressState(dresses: list, isLoading: false)));
  }

  Future<void> reserve(String id, Reservation res) async => await _repo.addReservation(id, res);

  Future<void> deleteReservation(String dressId, Reservation res) async =>
      await _repo.removeReservation(dressId, res);

  List<Map<String, dynamic>> getReservationsForDate(DateTime date) {
    String target = "${date.year}-${date.month}-${date.day}";
    List<Map<String, dynamic>> results = [];
    for (var d in state.dresses) {
      for (var r in d.reservations) {
        if (r.date == target) {
          results.add({
            'dressId': d.id,
            'dressName': d.name,
            'reservation': r,
          });
        }
      }
    }
    return results;
  }
}
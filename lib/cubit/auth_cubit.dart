import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

class AuthCubit extends Cubit<User?> {
  final FirebaseAuth _auth = FirebaseAuth.instance;
  AuthCubit() : super(FirebaseAuth.instance.currentUser) {
    _auth.authStateChanges().listen((user) => emit(user));
  }
  Future<void> login(String e, String p) async => await _auth.signInWithEmailAndPassword(email: e, password: p);
  Future<void> logout() async => await _auth.signOut();
}